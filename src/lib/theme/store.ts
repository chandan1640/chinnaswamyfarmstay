/**
 * The single running clock for the whole site.
 *
 * This module is deliberately framework free: it imports no React and touches no
 * JSX. React subscribes to it, it never subscribes to React. That inversion is
 * what allows a value that changes sixty times a second to repaint the entire
 * page without a single re-render: the loop writes CSS custom properties onto
 * <html> and the cascade does the rest.
 *
 * Three decisions here are load bearing and easy to undo by accident.
 *
 *   1. `cycle` is DERIVED from a timestamp minus a stored origin. It is never
 *      accumulated by adding a per-frame delta. A backgrounded tab throttles
 *      requestAnimationFrame to something like one call a second, and an
 *      accumulator built from those deltas runs slow and drifts permanently out
 *      of step with the persisted value.
 *
 *   2. There are two subscription channels, not one. `subscribe` fires only when
 *      the discrete phase or the mode changes, which is four times per thirty-six
 *      seconds, and is what React's useSyncExternalStore is wired to.
 *      `subscribeFrame` fires every frame and is used only by things that write
 *      to the DOM imperatively (the dial, the veil). Wiring React to the
 *      continuous value would re-render the tree sixty times a second.
 *
 *   3. Coming back to a hidden tab re-anchors the origin to the LAST STORED
 *      cycle rather than to elapsed wall clock. Three minutes on another tab is
 *      five days of cycle; replaying it would strobe the visitor through ten
 *      inversions on return. The visit resumes where it paused.
 *
 * THE DAY ADVANCES ON ITS OWN, and this is a DELIBERATE DIVERGENCE from the site
 * being restored. In the original, `cycling` started false and the visitor had to
 * press play; the owner remembers the site as moving by itself and asked for that
 * explicitly, so `mode` starts at 'auto' and the loop runs from mount at the
 * original's nine second segment. WCAG 2.2 SC 2.2.2 applies the moment anything
 * auto-updates for longer than five seconds, so the pause is not optional: the
 * time control must keep a visible, keyboard-reachable pause that calls
 * `setMode('manual')`, and `prefers-reduced-motion` stops the advance outright
 * (see `startLoop`). Nothing here may make the cycle unstoppable.
 *
 * Everything that reads a browser API is guarded, because Next renders this
 * module's importers on the server first.
 */

import {
  COLOR_TOKENS,
  LUMINANCE_CLASS,
  PHASES,
  cssVarName,
  type Phase,
} from './palettes';
import {
  DAY_MS,
  cycleForPhase,
  cycleToMs,
  resolveTheme,
  wrapCycle,
  type ResolvedTheme,
} from './cycle';

export type ThemeMode = 'auto' | 'manual';

declare global {
  interface Window {
    /** Written by BOOT_SCRIPT before first paint. See boot.generated.ts. */
    __FS_BOOT_CYCLE__?: number;
    /** 'manual' when the boot script found a ?light= override or a stored one. */
    __FS_BOOT_MODE__?: ThemeMode;
    /** Whether the boot script saw prefers-reduced-motion. */
    __FS_BOOT_REDUCED__?: boolean;
  }
}

const STORAGE_KEY = 'fs:cycle';

/** Idle time after a manual change before the resume warning begins. */
const RESUME_IDLE_MS = 40_000;
/** Length of the warning itself: getResumeProgress() runs 0 to 1 across this. */
const RESUME_WARN_MS = 5_000;
/**
 * Two touches of the dial read as fiddling; the third reads as a preference.
 * Past this count auto never resumes again for the rest of the session, and the
 * only way back is the explicit control that calls setMode('auto').
 */
const MANUAL_LATCH_INTERACTIONS = 3;
/**
 * A drag fires markInteraction() on every pointermove. Anything closer together
 * than this is the same gesture, so it must not count towards the latch.
 */
const INTERACTION_GAP_MS = 1_500;
/**
 * A frame gap longer than this means the tab was throttled or the machine slept
 * without a visibilitychange we saw. Re-anchor instead of jumping.
 */
const STALL_MS = 1_500;

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const isBrowser = typeof window !== 'undefined';

const now = (): number =>
  typeof performance !== 'undefined' ? performance.now() : Date.now();

/* ------------------------------------------------------------------ state - */

let cycle = 0;
let mode: ThemeMode = 'auto';
let resolved: ResolvedTheme = resolveTheme(0);
let phase: Phase = resolved.phase;
/** The cycle value `resolved` was last computed from, for change detection. */
let cycleOfResolved = 0;

/** Timestamp that maps to cycle 0. cycle = wrap((now - origin) / DAY_MS). */
let origin = 0;
let lastTickAt = 0;

let reducedMotion = false;
let hydrated = false;
let started = false;
let runToken = 0;
let rafId = 0;

let lastInteractionAt = 0;
let interactionCount = 0;
let manualLatched = false;

const listeners = new Set<() => void>();
const frameListeners = new Set<(cycle: number, resolved: ResolvedTheme) => void>();

/** Last value written per CSS property, so we never set a property twice. */
const painted = new Map<string, string>();

const noop = () => {};

/* --------------------------------------------------------------- storage - */

type StoredState = { cycle: number; mode: ThemeMode };

/**
 * sessionStorage, not localStorage: the time of day is a property of this visit,
 * not of this browser. Coming back tomorrow should start at dawn again.
 * Every access is wrapped because Safari in private mode throws on write and
 * some embedded webviews throw even on read.
 */
function readStorage(): StoredState | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const record = parsed as Partial<StoredState>;
    if (typeof record.cycle !== 'number' || !Number.isFinite(record.cycle)) return null;
    return {
      cycle: wrapCycle(record.cycle),
      mode: record.mode === 'manual' ? 'manual' : 'auto',
    };
  } catch {
    return null;
  }
}

function persist(): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ cycle, mode }));
  } catch {
    // Private mode, quota, or a sandboxed iframe. The cycle simply restarts.
  }
}

/* ----------------------------------------------------------- computation - */

function readReducedMotion(): boolean {
  try {
    return window.matchMedia(REDUCED_MOTION_QUERY).matches;
  } catch {
    return false;
  }
}

/** Nearest phase anchor. Used to freeze cleanly when motion is suppressed. */
function snapToAnchor(value: number): number {
  return (Math.round(wrapCycle(value) * PHASES.length) % PHASES.length) / PHASES.length;
}

/**
 * With reduced motion on there is no ramp to be halfway through, so the veil
 * (which exists purely to soften the inversion) is forced off. Snapping the
 * cycle in setCycle means this is normally already zero; the guard covers the
 * moment the OS setting is toggled mid-ramp.
 */
function computeResolved(value: number): ResolvedTheme {
  const next = resolveTheme(value);
  if (reducedMotion && next.veil !== 0) return { ...next, veil: 0 };
  return next;
}

/** Re-points the origin so that `cycle` is the value produced right now. */
function anchorOrigin(at: number): void {
  origin = at - cycleToMs(cycle);
  lastTickAt = at;
}

/* --------------------------------------------------------------- painting - */

function setProp(root: HTMLElement, name: string, value: string): void {
  if (painted.get(name) === value) return;
  painted.set(name, value);
  root.style.setProperty(name, value);
}

/**
 * One batched pass. Custom properties, data-phase and color-scheme all land in
 * the same task so nothing can be observed out of step: a frame where
 * data-phase says night but --paper is still cream would flash every
 * phase-conditional rule on the page.
 *
 * The property list is COLOR_TOKENS, in order, run through the same
 * `cssVarName` the boot script's generator mirrors, so `--sky-top` through
 * `--scrim` are all written here and adding a fifteenth token to palettes.ts
 * needs no edit in this file.
 */
function paint(next: ResolvedTheme): void {
  const root = document.documentElement;
  for (const token of COLOR_TOKENS) {
    setProp(root, cssVarName(token), next.palette[token]);
  }
  if (root.dataset.phase !== next.phase) root.dataset.phase = next.phase;
  // Defensive: `resolveTheme` copies `colorScheme` off the phase's PaletteSpec,
  // and at the time of writing the PALETTES literals do not actually declare it,
  // so this can arrive undefined. LUMINANCE_CLASS is the same fact and is always
  // present. Writing `undefined` here would clear the property and hand the
  // browser's own dark-mode heuristics the form controls and scrollbars.
  const scheme = next.colorScheme ?? LUMINANCE_CLASS[next.phase];
  if (root.style.colorScheme !== scheme) {
    root.style.colorScheme = scheme;
  }
}

function emitFrame(): void {
  for (const cb of frameListeners) cb(cycle, resolved);
}

function emitDiscrete(): void {
  for (const cb of listeners) cb();
}

/**
 * Recomputes, repaints and notifies. `force` skips the "cycle has not moved"
 * shortcut, which matters when the reduced-motion setting changes underneath a
 * stationary cycle.
 */
function apply(force = false): void {
  if (force || cycleOfResolved !== cycle) {
    cycleOfResolved = cycle;
    resolved = computeResolved(cycle);
    if (isBrowser) paint(resolved);
  }
  emitFrame();
  if (resolved.phase !== phase) {
    phase = resolved.phase;
    emitDiscrete();
  }
}

/* ------------------------------------------------------------------- loop - */

function tick(at: number): void {
  if (mode === 'auto' && !reducedMotion) {
    // A long gap means throttling or sleep. Continue from where we were rather
    // than replaying the missing time at thirty-six seconds to the day.
    if (at - lastTickAt > STALL_MS) anchorOrigin(at);
    cycle = wrapCycle((at - origin) / DAY_MS);
  } else if (mode === 'manual') {
    maybeResume(at);
  }
  lastTickAt = at;
  apply();
}

function frame(at: number): void {
  rafId = window.requestAnimationFrame(frame);
  tick(at);
}

function startLoop(): void {
  // Reduced motion does not slow the cycle down, it never starts it.
  if (rafId || reducedMotion || !isBrowser) return;
  lastTickAt = now();
  rafId = window.requestAnimationFrame(frame);
}

function stopLoop(): void {
  if (!rafId) return;
  window.cancelAnimationFrame(rafId);
  rafId = 0;
}

/* -------------------------------------------------------- manual override - */

function maybeResume(at: number): void {
  if (manualLatched || reducedMotion) return;
  if (at - lastInteractionAt >= RESUME_IDLE_MS + RESUME_WARN_MS) setMode('auto');
}

/* -------------------------------------------------------------- lifecycle - */

let hiddenIdle = 0;

function onVisibilityChange(): void {
  if (document.visibilityState === 'hidden') {
    // Remember how far into the idle countdown we were, so a minute spent on
    // another tab does not silently spend the visitor's manual override.
    hiddenIdle = now() - lastInteractionAt;
    persist();
    return;
  }
  reanchorAfterAbsence();
}

function onPageShow(): void {
  // bfcache restore: the document is the one we left, but performance.now() has
  // kept running the entire time it sat in the cache.
  reanchorAfterAbsence();
}

function reanchorAfterAbsence(): void {
  const at = now();
  anchorOrigin(at);
  lastInteractionAt = at - hiddenIdle;
  apply(true);
}

function onPageHide(): void {
  persist();
}

function onReducedMotionChange(event: MediaQueryListEvent): void {
  reducedMotion = event.matches;
  if (reducedMotion) {
    stopLoop();
    cycle = snapToAnchor(cycle);
  } else {
    anchorOrigin(now());
    if (started) startLoop();
  }
  apply(true);
}

let mediaQuery: MediaQueryList | null = null;

function attach(): void {
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pageshow', onPageShow);
  window.addEventListener('pagehide', onPageHide);
  try {
    mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    mediaQuery.addEventListener('change', onReducedMotionChange);
  } catch {
    mediaQuery = null;
  }
}

function detach(): void {
  document.removeEventListener('visibilitychange', onVisibilityChange);
  window.removeEventListener('pageshow', onPageShow);
  window.removeEventListener('pagehide', onPageHide);
  mediaQuery?.removeEventListener('change', onReducedMotionChange);
  mediaQuery = null;
}

/* ------------------------------------------------------------ hydration - */

/**
 * Adopts whatever the inline boot script already decided, so the runtime agrees
 * with the paint that is already on screen. Idempotent, and safe to call from
 * render (it touches storage but never the DOM).
 *
 * Falls back to reading ?light= and sessionStorage directly, because the boot
 * script is injected by the root layout and a route rendered in isolation (a
 * test, a story) may not have run it.
 */
export function hydrateFromBoot(): void {
  if (hydrated || !isBrowser) return;
  hydrated = true;

  reducedMotion = window.__FS_BOOT_REDUCED__ ?? readReducedMotion();

  const stored = readStorage();
  const override = readLightParam();

  let next: number;
  if (typeof window.__FS_BOOT_CYCLE__ === 'number') {
    next = window.__FS_BOOT_CYCLE__;
    mode = window.__FS_BOOT_MODE__ === 'manual' ? 'manual' : 'auto';
  } else if (override !== null) {
    next = override;
    mode = 'manual';
  } else if (stored) {
    next = stored.cycle;
    mode = stored.mode;
  } else {
    next = 0;
    mode = 'auto';
  }

  // A ?light= permalink is a deliberate request for one particular light, most
  // often a screenshot or a link somebody sent. It must not drift back to auto
  // forty-five seconds later, so it latches immediately.
  if (override !== null) manualLatched = true;

  cycle = reducedMotion ? snapToAnchor(next) : wrapCycle(next);
  const at = now();
  anchorOrigin(at);
  lastInteractionAt = at;
  resolved = computeResolved(cycle);
  cycleOfResolved = cycle;
  phase = resolved.phase;
}

/**
 * `?light=night` or `?light=0.5`. This exists so a link can point somebody at
 * the site as it looks after dark, and so screenshots are reproducible.
 */
function readLightParam(): number | null {
  try {
    const raw = new URLSearchParams(window.location.search).get('light');
    if (!raw) return null;
    const index = (PHASES as readonly string[]).indexOf(raw);
    if (index >= 0) return index / PHASES.length;
    const numeric = Number.parseFloat(raw);
    return Number.isFinite(numeric) ? wrapCycle(numeric) : null;
  } catch {
    return null;
  }
}

/* -------------------------------------------------------------- public - */

export function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/**
 * The per-frame channel. Only for subscribers that write to the DOM through a
 * ref. Anything that calls setState from here defeats the entire design.
 */
export function subscribeFrame(
  cb: (cycle: number, resolved: ResolvedTheme) => void,
): () => void {
  frameListeners.add(cb);
  return () => {
    frameListeners.delete(cb);
  };
}

export function getPhaseSnapshot(): Phase {
  hydrateFromBoot();
  return phase;
}

/**
 * Always dawn, which is PHASES[0] and the value the root layout's `data-phase`,
 * the boot script's fallback and the CSS initial values all agree on. The server
 * has no visitor and no clock, so it renders dawn and useSyncExternalStore
 * reconciles to the real phase after hydration. Returning anything
 * time-dependent here would produce a hydration mismatch on every load.
 */
export function getServerPhaseSnapshot(): Phase {
  return PHASES[0];
}

export function getModeSnapshot(): ThemeMode {
  hydrateFromBoot();
  return mode;
}

export function getServerModeSnapshot(): ThemeMode {
  return 'auto';
}

export function getCycle(): number {
  return cycle;
}

export function getResolved(): ResolvedTheme {
  return resolved;
}

/**
 * Moves the day. With `manual` the auto advance stops and the idle countdown
 * that eventually gives control back begins.
 *
 * Under reduced motion the value snaps to the nearest anchor: there is no
 * transition to be partway through, so a dragged dial lands on a whole phase.
 */
export function setCycle(value: number, opts?: { manual?: boolean }): void {
  const next = reducedMotion ? snapToAnchor(value) : wrapCycle(value);
  const at = now();

  if (opts?.manual) {
    markInteraction();
    if (mode !== 'manual') {
      mode = 'manual';
      cycle = next;
      anchorOrigin(at);
      apply(true);
      emitDiscrete();
      return;
    }
  }

  cycle = next;
  anchorOrigin(at);
  apply();
}

export function setMode(next: ThemeMode): void {
  if (next === mode) return;
  mode = next;
  if (next === 'auto') {
    // Explicit resume clears the latch, otherwise the control would be a
    // one-shot that stops working the moment the visitor uses the dial again.
    manualLatched = false;
    interactionCount = 0;
    anchorOrigin(now());
    startLoop();
  } else {
    markInteraction();
  }
  apply(true);
  emitDiscrete();
}

/**
 * Whole-phase step, wrapping. Steps from the phase currently displayed rather
 * than from the raw cycle, so pressing "next" halfway through a ramp goes where
 * the visitor expects rather than back to where the ramp started.
 */
export function nudgePhase(delta: number): void {
  const from = PHASES.indexOf(resolved.phase);
  const to = (from + Math.round(delta) + PHASES.length * 2) % PHASES.length;
  setCycle(cycleForPhase(PHASES[to]), { manual: true });
}

/**
 * Resets the auto-resume countdown. Called on every pointermove of a drag, so
 * the latch counter only advances when a gesture is genuinely separate from the
 * one before it.
 */
export function markInteraction(): void {
  const at = now();
  if (at - lastInteractionAt > INTERACTION_GAP_MS) {
    interactionCount += 1;
    if (interactionCount >= MANUAL_LATCH_INTERACTIONS) manualLatched = true;
  }
  lastInteractionAt = at;
}

/**
 * 0 while the override is fresh, then 0 to 1 across the five seconds before auto
 * takes over. Always 0 once the override has latched, and under reduced motion,
 * where there is no auto cycle to hand control back to.
 */
export function getResumeProgress(): number {
  if (mode !== 'manual' || manualLatched || reducedMotion) return 0;
  const idle = now() - lastInteractionAt;
  if (idle <= RESUME_IDLE_MS) return 0;
  const progress = (idle - RESUME_IDLE_MS) / RESUME_WARN_MS;
  return progress > 1 ? 1 : progress;
}

export function isReducedMotion(): boolean {
  return reducedMotion;
}

/**
 * Begins the one loop. Returns its stop function, which is what the provider
 * hands React as an effect cleanup. Calling this twice is a no-op: there is
 * exactly one ThemeProvider on the site and exactly one rAF loop.
 */
export function start(): () => void {
  if (!isBrowser) return noop;
  hydrateFromBoot();
  if (started) return noop;
  started = true;
  const token = ++runToken;

  attach();
  anchorOrigin(now());
  apply(true);
  startLoop();

  return () => {
    if (token !== runToken) return;
    started = false;
    stopLoop();
    detach();
    persist();
  };
}
