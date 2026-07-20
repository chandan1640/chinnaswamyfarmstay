/**
 * Mounts the day cycle and hands React two read-only views of it.
 *
 * The one thing that must never change here: `children` is an OPAQUE SLOT. It is
 * rendered exactly as received, never mapped, cloned, counted or inspected.
 * Touching children would pull every page below this provider into the client
 * module graph and turn a mostly-server site into a fully client-rendered one.
 * A Server Component passed through as a child stays a Server Component; a
 * Server Component that a Client Component reaches into does not.
 *
 * There is no React context and no state holding the theme. The continuous value
 * lives in the store and is written straight to <html>; the only thing React
 * ever learns is the discrete phase, four times per thirty-six seconds, through
 * useSyncExternalStore.
 *
 * It also mounts the two full-viewport decorations, and it is the only place
 * either of them should ever be mounted: `SkyLayer` (the gradient behind
 * everything, plus the grain in front of it) and `PhaseVeil` (the sheet that
 * covers the one inversion). They live here rather than in the root layout so
 * that they are siblings of `{children}` and outside anything the router
 * replaces, and so that the layout does not have to know they exist.
 */

'use client';

import { useEffect, useLayoutEffect, useSyncExternalStore, type ReactNode } from 'react';

import PhaseVeil from './PhaseVeil';
import SkyLayer from './SkyLayer';
import {
  getModeSnapshot,
  getPhaseSnapshot,
  getServerModeSnapshot,
  getServerPhaseSnapshot,
  hydrateFromBoot,
  start,
  subscribe,
  type ThemeMode,
} from '@/lib/theme/store';
import type { Phase } from '@/lib/theme/palettes';

/**
 * useLayoutEffect called unguarded warns on every server render, and useEffect
 * alone would let one painted frame through with the boot script's palette but
 * the runtime's idea of the cycle unadopted.
 */
const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export default function ThemeProvider({ children }: { children: ReactNode }) {
  // Adopt whatever the inline boot script already put on screen, before paint,
  // so the runtime never contradicts the first frame.
  useIsomorphicLayoutEffect(() => {
    hydrateFromBoot();
  }, []);

  // start() returns its own stop function, which is exactly the cleanup React
  // wants. One provider, one requestAnimationFrame loop, for the whole site.
  // The loop begins advancing immediately: see the auto-cycle note in store.ts.
  useEffect(() => start(), []);

  return (
    <>
      {/* First in the DOM and last in the paint order: it sits at z-index -1. */}
      <SkyLayer />
      {children}
      <PhaseVeil />
    </>
  );
}

/** The phase currently on screen. Re-renders only when it actually changes. */
export function useThemePhase(): Phase {
  return useSyncExternalStore(subscribe, getPhaseSnapshot, getServerPhaseSnapshot);
}

/** Whether the day is advancing on its own or the visitor has taken the wheel. */
export function useThemeMode(): ThemeMode {
  return useSyncExternalStore(subscribe, getModeSnapshot, getServerModeSnapshot);
}
