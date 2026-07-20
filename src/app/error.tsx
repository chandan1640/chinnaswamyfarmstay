/**
 * The route-level error boundary.
 *
 * A client component, because that is what a React error boundary is. It sits
 * below the root layout, so `ThemeProvider` is still mounted above it: the day
 * cycle keeps running, the palette keeps changing, and this page is coloured like
 * the rest of the site rather than being a white rectangle in the middle of an
 * evening.
 *
 * It uses `unstable_retry` rather than `reset`. Both are passed by Next 16 and
 * the difference matters: `reset` only clears the boundary's own state, so a
 * failure that happened on the server is re-thrown immediately and the visitor
 * watches the same page flicker and come back. `unstable_retry` refreshes the
 * route from the server first, which is the only version of "try again" that can
 * actually succeed. It is prefixed `unstable_` upstream; if that name is ever
 * removed, `reset` is still in the props and is the fallback.
 *
 * Nothing here shows `error.message`. In production Next replaces a server
 * error's message with a generic string plus a digest anyway, and printing raw
 * text from an exception onto a page is how internal paths end up in
 * screenshots. The digest is shown, because it is the only thing that lets
 * anybody match this screen to a server log.
 */

'use client';

import { useEffect } from 'react';

export default function RouteError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    // No error reporting service is wired up yet. This at least puts it in the
    // browser console with a stack, which is more than a silent boundary does.
    console.error('Route error:', error);
  }, [error]);

  return (
    <div className="page-head shell">
      <p className="eyebrow">Something broke</p>

      <h1 className="page-title mt-[var(--space-xs)]">That did not load.</h1>

      <p className="lead">
        The fault is on our side, not yours. Trying again usually works; if it
        does not, the rest of the site still will.
      </p>

      <div className="mt-[var(--space-l)] flex flex-wrap gap-[var(--space-s)]">
        <button type="button" onClick={unstable_retry} className="btn btn--solid">
          Try this page again
        </button>

        {/* A plain anchor, not next/link. If the client router is what broke, a
            soft navigation fails the same way; a full document load starts over
            from a known good state. This is the one place in the project where
            the lint rule below is wrong. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="btn btn--ghost">
          Back to the beginning
        </a>
      </div>

      {error.digest ? (
        <p className="mt-[var(--space-l)] font-mono text-[var(--step--1)] text-ink-muted">
          Reference: {error.digest}
        </p>
      ) : null}
    </div>
  );
}
