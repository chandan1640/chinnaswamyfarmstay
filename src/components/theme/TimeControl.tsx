/**
 * The time control: the pill at the bottom of every page that lets a visitor
 * hold the site at one hour, or hand it back to the clock.
 *
 * This is a restoration of the original site's `theme/TimeControl.tsx`, down to
 * the four segments, the English label over its Kannada name, the sliding plate
 * under the live phase and the play/pause on the right. What changed, and why,
 * is documented at each point below.
 *
 * THREE THINGS HERE ARE LOAD BEARING.
 *
 *   1. IT SUBSCRIBES TO THE DISCRETE CHANNEL ONLY. `useThemePhase` and
 *      `useThemeMode` both go through `store.subscribe`, which fires four times
 *      per thirty-six second day. The continuous cycle value is never read into
 *      React; the sliding plate is positioned from the phase index, not from the
 *      cycle, so this component renders four times a day rather than sixty times
 *      a second. Reaching for `subscribeFrame` here would undo the entire design
 *      of `lib/theme/store.ts`.
 *
 *   2. NOTHING IS SELECTED WHILE THE DAY IS ADVANCING. See the long comment on
 *      `advancing` below. This is the answer to "a screen reader user must not
 *      hear a phase name every nine seconds forever", and it is a real state
 *      rather than a lie: while the clock is running the visitor has not chosen
 *      an hour, so no radio is checked.
 *
 *   3. THE PAUSE IS NOT OPTIONAL. The day starts advancing on its own (a
 *      deliberate divergence from the original, see the header of `store.ts`),
 *      which puts the page under WCAG 2.2 SC 2.2.2 the moment it loads. This
 *      control is the required mechanism: a visible, keyboard-reachable pause
 *      that calls `setMode('manual')`. Do not make it conditional on anything
 *      other than reduced motion, where the cycle never started.
 *
 * WHY THE CSS IS AN INLINE `<style>` AND NOT A `.css` FILE. Two reasons, and
 * the same pattern is already used by the sibling `SkyLayer`. React 19's
 * `precedence` hoists this into `<head>` during the server render and dedupes
 * it, so the pill is styled in the first painted frame instead of arriving
 * unstyled and snapping into shape. And the sliding plate, the aria-driven
 * states and the reduced-motion rules do not survive translation into utility
 * classes without becoming less readable than the stylesheet they replace.
 */

'use client';

import {
  useCallback,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';

import { useThemeMode, useThemePhase } from './ThemeProvider';
import { cycleForPhase } from '@/lib/theme/cycle';
import { PALETTES, PHASES, type Phase } from '@/lib/theme/palettes';
import { setCycle, setMode } from '@/lib/theme/store';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Reduced motion as an external store rather than `useState` + effect, so the
 * server snapshot (`false`) and the first client render agree and there is no
 * hydration warning, and so a visitor who changes the OS setting with the page
 * open sees the control update without a reload.
 */
function subscribeReducedMotion(onChange: () => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function getReducedMotion(): boolean {
  try {
    return window.matchMedia(REDUCED_MOTION_QUERY).matches;
  } catch {
    return false;
  }
}

/** The server has no media queries, and no motion to reduce. */
const getServerReducedMotion = (): boolean => false;

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getServerReducedMotion,
  );
}

export default function TimeControl() {
  const phase = useThemePhase();
  const mode = useThemeMode();
  const reduced = useReducedMotion();

  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  /**
   * Is the day moving by itself right now? Two ways for it not to be: the
   * visitor pressed pause (`mode === 'manual'`), or the OS asked for less
   * motion, in which case `store.startLoop` never started and the phase is
   * frozen wherever it was.
   *
   * THIS IS THE ANNOUNCEMENT FIX. `aria-checked` is only ever true when this is
   * false, so an auto-advance mutates no ARIA state at all and produces no
   * announcement, however long the visitor leaves the page open and wherever
   * their focus happens to be sitting. The alternative, a radiogroup whose
   * checked item moves on its own, reads a phase name at a screen reader user
   * every nine seconds until they leave.
   *
   * It is also honest rather than a convenient fiction: an unchecked radiogroup
   * is the normal state of a group nobody has answered yet, and while the clock
   * is running the visitor genuinely has not chosen an hour. The moment they
   * pick one, `setCycle(..., { manual: true })` flips the store to manual, that
   * radio becomes checked, and the one change worth hearing is announced.
   * The hint below spells the state out for anyone who arrives mid-cycle.
   */
  const advancing = mode === 'auto' && !reduced;

  /** Which segment the plate sits under. Always the phase on screen. */
  const liveIndex = PHASES.indexOf(phase);

  const select = useCallback((next: Phase) => {
    // `manual: true` is what stops the cycle, so choosing an hour and pressing
    // pause are the same gesture as far as the store is concerned. It also
    // counts towards the store's latch: fiddle three times and auto never
    // resumes on its own again for the rest of the visit.
    setCycle(cycleForPhase(next), { manual: true });
  }, []);

  /** Selects and moves focus together, which is the radiogroup convention. */
  const move = useCallback(
    (index: number) => {
      const wrapped = ((index % PHASES.length) + PHASES.length) % PHASES.length;
      select(PHASES[wrapped]);
      buttons.current[wrapped]?.focus();
    },
    [select],
  );

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      // Arrow keys step from the segment that is currently lit, which is the one
      // the plate is under, so the first arrow press always lands somewhere the
      // visitor can predict, whether or not anything was selected.
      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          event.preventDefault();
          move(liveIndex + 1);
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          event.preventDefault();
          move(liveIndex - 1);
          break;
        case 'Home':
          event.preventDefault();
          move(0);
          break;
        case 'End':
          event.preventDefault();
          move(PHASES.length - 1);
          break;
        default:
          break;
      }
    },
    [liveIndex, move],
  );

  const toggleCycle = useCallback(() => {
    setMode(advancing ? 'manual' : 'auto');
  }, [advancing]);

  // The plate's position. A custom property rather than a computed `left`, so
  // the transform stays a single compositor-friendly translate and the four
  // stops are expressed once, in CSS, as a percentage of one segment.
  const trackStyle = { '--fs-tc-index': liveIndex } as CSSProperties;

  return (
    <div className="fs-tc" role="group" aria-label="Time of day">
      <style
        href="fs-time-control"
        precedence="high"
        dangerouslySetInnerHTML={{ __html: TIME_CONTROL_CSS }}
      />

      {/*
       * Not 'aria-live'. Its text changes with 'advancing', and a description is
       * only read when focus enters the group, which is exactly when it is
       * useful and never on a nine second timer.
       */}
      <span id="fs-tc-hint" className="fs-tc__sr">
        {advancing
          ? 'The light is moving through the day on its own. Choose an hour to hold it there.'
          : 'The light is held. Press play to let the day move again.'}
      </span>

      <div
        className="fs-tc__track"
        role="radiogroup"
        aria-label="Choose the hour of the land"
        aria-describedby="fs-tc-hint"
        onKeyDown={onKeyDown}
        style={trackStyle}
      >
        {/* Decorative: the state it depicts is already carried by aria-checked
            and, while the day is advancing, by the description above. */}
        <span className="fs-tc__plate" aria-hidden="true" />

        {PHASES.map((option, index) => {
          const spec = PALETTES[option];
          const live = index === liveIndex;
          return (
            <button
              key={option}
              ref={(element) => {
                buttons.current[index] = element;
              }}
              type="button"
              role="radio"
              aria-checked={!advancing && live}
              /*
               * Roving tabindex: exactly one segment is in the tab order, and it
               * is the lit one, so Tab lands where the eye already is. When
               * nothing is checked (the day is advancing) this is still a single
               * stop, which is what the pattern requires.
               */
              tabIndex={live ? 0 : -1}
              data-live={live ? 'true' : undefined}
              className="fs-tc__seg"
              onClick={() => select(option)}
            >
              <span className="fs-tc__label">{spec.label}</span>
              {/* `lang` so a screen reader switches voice, and so the browser
                  reaches for a Kannada face rather than a Latin fallback. */}
              <span className="fs-tc__kn" lang="kn">
                {spec.kannada}
              </span>
            </button>
          );
        })}
      </div>

      {/*
       * Under reduced motion there is no auto cycle to pause: `store.startLoop`
       * refuses to start and `setMode('auto')` would leave a play button that
       * claims to be playing while nothing moves. The original hid it for the
       * same reason. The four segments remain, as four instant buttons, so the
       * whole day is still reachable.
       */}
      {!reduced && (
        <>
          <span className="fs-tc__sep" aria-hidden="true" />
          <button
            type="button"
            className="fs-tc__cycle"
            /*
             * No 'aria-pressed'. The label already names the state and the
             * action, and a toggle that both renames itself and reports pressed
             * announces the same fact twice, in opposite senses.
             */
            aria-label={advancing ? 'Pause the moving day' : 'Let the day move again'}
            onClick={toggleCycle}
          >
            {advancing ? (
              <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <rect x="3.5" y="2.5" width="3" height="11" rx="1" />
                <rect x="9.5" y="2.5" width="3" height="11" rx="1" />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M4 2.8v10.4a.7.7 0 0 0 1.06.6l8.4-5.2a.7.7 0 0 0 0-1.2L5.06 2.2A.7.7 0 0 0 4 2.8Z" />
              </svg>
            )}
          </button>
        </>
      )}
    </div>
  );
}

/**
 * Every colour here is a theme custom property written by the rAF loop, so the
 * pill moves through the day with the page. The pairs used are exactly the ones
 * `palettes.test.ts` holds to 4.5:1 at four hundred sampled points around the
 * loop: ink and inkMuted on paper and paperRaised, accent on paperRaised.
 * Introducing a new pair here means adding it to CONTRAST_FLOORS.
 *
 * `transition` is named property by property and never on a colour. The colour
 * tokens are registered with `@property` and are already being interpolated by
 * the loop; a CSS transition on top of that is a second interpolator chasing the
 * first, and it desynchronises from the inversion veil.
 */
const TIME_CONTROL_CSS = `
.fs-tc {
  position: fixed;
  left: 50%;
  bottom: clamp(0.75rem, 3vw, 1.6rem);
  transform: translateX(-50%);
  /*
   * Above the page and its header, below PhaseVeil at 900: the pill recolours
   * with everything else, so the veil that hides the inversion has to cover it
   * too or the swap shows here and nowhere else.
   */
  z-index: 800;
  display: flex;
  align-items: stretch;
  gap: 0.25rem;
  padding: 0.25rem;
  border-radius: 999px;
  max-width: calc(100vw - 1.5rem);
  /*
   * Slightly translucent over a blur, so the land shows through and the pill
   * reads as glass laid on the page rather than as a bar bolted to it. 92% and
   * not the original's 82%: the backdrop here is a live gradient, and the
   * contrast floors this control is held to assume the paper underneath the
   * text is close to opaque.
   */
  background-color: color-mix(in srgb, var(--paper) 92%, transparent);
  border: 1px solid var(--hairline);
  box-shadow: 0 6px 24px color-mix(in srgb, var(--scrim) 20%, transparent);
  backdrop-filter: blur(14px) saturate(1.08);
  color: var(--ink);
  font-family: var(--font-mono), ui-sans-serif, system-ui, sans-serif;
  transition: none;
}

.fs-tc__track {
  position: relative;
  display: flex;
  align-items: stretch;
  min-width: 0;
  border-radius: 999px;
  /*
   * NO "overflow: hidden" here, unlike the original. The focus ring is an
   * outline with a 3px offset, and a clipped track ate it on the first and last
   * segment, which are precisely the two a keyboard visitor arrives at.
   * The plate carries its own radius instead.
   */
}

/*
 * The plate. One quarter of the track, translated by whole multiples of its own
 * width, so the four stops need no measurement and no resize observer.
 */
.fs-tc__plate {
  position: absolute;
  inset-block: 0;
  left: 0;
  width: 25%;
  border-radius: 999px;
  /*
   * Turmeric, not raised paper. The original mixed the brand gold into the
   * plate at 26% with a 55% border, and every screenshot of the old site shows a
   * distinctly gold stop under the live segment. Painting it in 'paper-raised'
   * puts it in the same colour family as the pill it sits inside, so the one
   * thing the control has to communicate, which hour you are looking at, reads
   * as barely there.
   *
   * This is a fill behind a label, not a text colour, so it uses 'accent-fill'
   * (the brand value) rather than 'accent' (the darkened text-safe one). The
   * label above it stays 'ink' and keeps its own tested contrast, because the
   * mix is mostly transparent and sits over 'paper-raised' either way.
   */
  background-color: color-mix(in srgb, var(--accent-fill) 26%, transparent);
  border: 1px solid color-mix(in srgb, var(--accent-fill) 55%, transparent);
  box-shadow: 0 1px 3px color-mix(in srgb, var(--scrim) 16%, transparent);
  transform: translateX(calc(var(--fs-tc-index, 0) * 100%));
  transition: transform 460ms cubic-bezier(0.22, 1, 0.36, 1);
  pointer-events: none;
}

.fs-tc__seg {
  position: relative;
  z-index: 1;
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  padding: 0.4rem clamp(0.4rem, 2.4vw, 1.05rem);
  background: transparent;
  border: 0;
  border-radius: 999px;
  cursor: pointer;
  color: var(--ink-muted);
  line-height: 1.15;
  transition: color 160ms ease;
}

/* The lit segment, whether the visitor chose it or the clock did. */
.fs-tc__seg[data-live='true'] .fs-tc__label {
  color: var(--accent);
}

.fs-tc__seg:hover .fs-tc__label,
.fs-tc__seg:focus-visible .fs-tc__label {
  color: var(--ink);
}

.fs-tc__label {
  /*
   * A system monospace rather than a fifth webfont: the original set these in
   * mono, and the even advance is most of why a four item row of short words
   * reads as a dial rather than as navigation. No download, and the Kannada
   * line below deliberately does not inherit it, because no mono stack has
   * Kannada glyphs and the fallback chain would pick the face at random.
   */
  font-family: ui-monospace, sfmono-regular, menlo, consolas, monospace;
  font-size: clamp(0.58rem, 2.1vw, 0.7rem);
  letter-spacing: 0.09em;
  text-transform: uppercase;
  white-space: nowrap;
  color: var(--ink-muted);
  transition: color 160ms ease;
}

.fs-tc__kn {
  font-size: clamp(0.55rem, 2vw, 0.66rem);
  /* inkMuted at full strength, not ink at reduced opacity: opacity would take
     the pair below the 4.5:1 the palette gate proves for these two colours. */
  color: var(--ink-muted);
  white-space: nowrap;
}

.fs-tc__sep {
  flex: 0 0 1px;
  width: 1px;
  align-self: stretch;
  margin-block: 0.35rem;
  background-color: var(--hairline);
}

.fs-tc__cycle {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.35rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--accent);
  cursor: pointer;
  transition: background-color 160ms ease;
}

.fs-tc__cycle:hover {
  background-color: color-mix(in srgb, var(--accent-fill) 16%, transparent);
}

.fs-tc__cycle svg {
  width: 0.95rem;
  height: 0.95rem;
  display: block;
}

/* Visually hidden, still read. Not "display: none", which removes it. */
.fs-tc__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

/*
 * Below this the pill spans the viewport rather than sitting centred, which is
 * what the original did and what the surviving mobile screenshot shows. The
 * Kannada line SURVIVES the change, unlike the original, which hid it under
 * 560px: it is half the point of the control and it does fit at 360px once the
 * type scales down. Only below 340px, where four segments plus the play button
 * genuinely cannot hold four Latin words and four Kannada ones, does it go.
 */
@media (max-width: 560px) {
  .fs-tc {
    left: 0.5rem;
    right: 0.5rem;
    bottom: 0.5rem;
    transform: none;
    max-width: none;
  }

  .fs-tc__track {
    flex: 1 1 auto;
  }

  .fs-tc__seg {
    padding-inline: 0.2rem;
  }
}

@media (max-width: 339px) {
  .fs-tc__kn {
    display: none;
  }
}

/*
 * Reduced motion. The plate does not slide, it is simply already there. The
 * global rule in globals.css forces every transition to 0.01ms, which would do
 * the same thing, but naming it here means this component is correct on its own
 * and does not silently depend on a stylesheet it does not own.
 */
@media (prefers-reduced-motion: reduce) {
  .fs-tc__plate,
  .fs-tc__seg,
  .fs-tc__label,
  .fs-tc__cycle {
    transition: none;
  }
}
`;
