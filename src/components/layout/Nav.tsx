/**
 * The top navigation bar, and the skip link that precedes it.
 *
 * This is a deliberate reversal of an earlier build, which had no navbar. The
 * original site had one and the owner asked for it back: logo left, five
 * letter-spaced mono links right, a turmeric underline under the current route,
 * the whole bar translucent so the sky shows through it.
 *
 * WHAT IT READS. Items come from `content/nav`, never from a list written here.
 * That module is also what the sitemap and the 404 page read, so a route cannot
 * exist in the nav and be missing from the sitemap. Note there are five entries,
 * not the original's six: `/gallery` is gone, replaced by the 360 tour on
 * `/farm`.
 *
 * THE MOBILE MENU IS A NATIVE `<dialog>`, and that is the whole point. A
 * hand-rolled panel needs a focus trap, an inert background, Escape handling and
 * focus restoration, and hand-rolled focus traps are subtly wrong far more often
 * than they are right (the usual failure is Tab escaping into browser chrome and
 * never coming back). `showModal()` gets all four correct in the browser: the
 * top layer traps focus, everything behind it goes inert, Escape fires `cancel`
 * then `close`, and the browser returns focus to the element that opened it. The
 * two things it does NOT do are lock body scroll and tell the trigger button
 * what state it is in, so this component does exactly those two things and
 * nothing more.
 *
 * POSITION: FIXED, and the consequence for other pages. The bar floats over the
 * sky rather than sitting in the flow, so page content runs underneath it. This
 * component publishes `--fs-nav-h` on `:root` for layouts that need to clear it,
 * and sets `scroll-padding-top` so that an in-page anchor (`/stay#chinnaswamy`,
 * for one) does not land its heading behind the bar.
 *
 * The scroll listener does two things. Above 24px it swaps in a translucent
 * paper wash so the links stay legible over whatever section has scrolled up;
 * above the fold the bar is pure type over the sky. Separately, it tracks
 * scroll direction and slides the whole bar off the top on the way down,
 * bringing it back on any scroll up — it isn't needed while a visitor is
 * reading down a page, and hiding it gives the scenery the full frame. That
 * hide is cancelled under 820px, where the toggle button is the only way to
 * reach the menu and has to stay reachable regardless of scroll direction.
 */

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

import Logo from '@/components/brand/Logo';
import { NAV } from '@/content/nav';
import { SITE } from '@/content/site';

const NAV_CSS = `
:root {
  /* Sized to clear the 72px logo mark plus its 0.7rem downward nudge
     (Logo/fs-nav__brand below) with room either side, not just the type. */
  --fs-nav-h: clamp(6rem, 5rem + 2vw, 6.75rem);
}

/*
 * Anchors must not land under the fixed bar. Set on <html> because that is the
 * scrolling element; \`scroll-margin\` on every target would be the same fix
 * applied in a hundred places.
 */
html { scroll-padding-top: calc(var(--fs-nav-h) + 1.5rem); }

.fs-nav {
  position: fixed;
  inset-block-start: 0;
  inset-inline: 0;
  z-index: 40;
  color: var(--ink);
  transform: translateY(0);
  transition: background-color 0.55s cubic-bezier(0.4, 0, 0.2, 1),
              box-shadow 0.55s cubic-bezier(0.4, 0, 0.2, 1),
              transform 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}

/*
 * Below the fold the bar needs a surface. \`color-mix\` against transparent
 * keeps it translucent while still reading as paper, and the blur is what makes
 * mono type survive a photograph scrolling past behind it.
 */
.fs-nav[data-scrolled="true"] {
  background-color: color-mix(in srgb, var(--paper) 74%, transparent);
  backdrop-filter: blur(12px) saturate(1.1);
  box-shadow: 0 1px 0 var(--hairline);
}

/*
 * Scrolling down past the fold slides the bar off the top; any upward scroll
 * (or a return near the top) brings it straight back. It isn't needed while
 * a visitor is reading their way down a page, and hiding it gives the
 * scenery the full frame. Cancelled below 820px (see the mobile breakpoint
 * further down): that's where the toggle button IS the only way to reach the
 * menu, so it has to stay put regardless of scroll direction.
 */
.fs-nav[data-hidden="true"] {
  transform: translateY(-100%);
}

.fs-nav__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  width: 100%;
  max-width: 1320px;
  min-height: var(--fs-nav-h);
  margin-inline: auto;
  padding-inline: clamp(1.2rem, 5vw, 4rem);
}

.fs-nav__brand {
  display: inline-flex;
  align-items: center;
  flex: none;
  color: inherit;
  text-decoration: none;
  border-radius: 2px;
}

/* Nudged down so the badge optically centres against the nav links. */
.fs-nav__brand .fs-logo__mark {
  position: relative;
  top: 0.7rem;
}

.fs-nav__links {
  display: flex;
  align-items: center;
  gap: clamp(1rem, 2vw, 2.5rem);
}

.fs-nav__link {
  position: relative;
  padding-block: 0.35rem;
  font-family: var(--font-mono, ui-monospace), ui-monospace, "SFMono-Regular", Menlo, monospace;
  font-size: clamp(0.83rem, 0.8rem + 0.15vw, 0.94rem);
  letter-spacing: 0.18em;
  text-transform: uppercase;
  text-decoration: none;
  color: inherit;
  opacity: 0.78;
  transition: opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

/*
 * The underline is a pseudo-element scaled from zero rather than a
 * \`text-decoration\`, so hover and the active state animate and so the rule sits
 * a consistent 2px below the baseline box regardless of the glyphs above it.
 */
.fs-nav__link::after {
  content: "";
  position: absolute;
  inset-inline: 0;
  inset-block-end: -2px;
  height: 1.5px;
  background: var(--accent-fill);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.fs-nav__link:hover,
.fs-nav__link:focus-visible,
.fs-nav__link[aria-current="page"] { opacity: 1; }

.fs-nav__link:hover::after,
.fs-nav__link[aria-current="page"]::after { transform: scaleX(1); }

.fs-nav__toggle {
  display: none;
  align-items: center;
  justify-content: center;
  /* 44px is the minimum comfortable touch target, and this is the only
     control on the page at small widths. */
  width: 44px;
  height: 44px;
  padding: 0;
  background: transparent;
  border: 0;
  color: inherit;
  cursor: pointer;
}

.fs-nav__toggle-glyph {
  display: inline-flex;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 22px;
}

.fs-nav__toggle-glyph span {
  display: block;
  width: 100%;
  height: 2px;
  border-radius: 2px;
  background: currentcolor;
  transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1),
              opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.fs-nav__toggle[aria-expanded="true"] .fs-nav__toggle-glyph span:nth-child(1) {
  transform: translateY(7px) rotate(45deg);
}
.fs-nav__toggle[aria-expanded="true"] .fs-nav__toggle-glyph span:nth-child(2) { opacity: 0; }
.fs-nav__toggle[aria-expanded="true"] .fs-nav__toggle-glyph span:nth-child(3) {
  transform: translateY(-7px) rotate(-45deg);
}

/* --- the modal menu ------------------------------------------------------ */

/*
 * A <dialog> arrives with a user-agent box (auto width, centred, a border, a
 * default padding) that has to be cleared before it can be a full-bleed panel.
 */
.fs-nav__dialog {
  position: fixed;
  inset: 0;
  width: 100%;
  max-width: none;
  height: 100%;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: var(--paper);
  color: var(--ink);
  overflow: auto;
  /* A flick past the end of the menu must not start scrolling the page behind
     it. Belt to the body scroll lock's braces. */
  overscroll-behavior: contain;
}

.fs-nav__dialog::backdrop { background: var(--scrim); }

.fs-nav__panel {
  display: flex;
  flex-direction: column;
  gap: 3rem;
  min-height: 100%;
  padding: 1rem clamp(1.2rem, 5vw, 4rem) 4rem;
}

.fs-nav__panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  min-height: var(--fs-nav-h);
}

.fs-nav__close {
  width: 44px;
  height: 44px;
  padding: 0;
  background: transparent;
  border: 0;
  color: inherit;
  font-size: 1.5rem;
  line-height: 1;
  cursor: pointer;
}

.fs-nav__menu {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.fs-nav__menu-link {
  width: fit-content;
  font-family: var(--font-display, Georgia), Georgia, serif;
  font-size: clamp(1.9rem, 1.5rem + 2vw, 3.3rem);
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1.05;
  text-decoration: none;
  color: inherit;
  opacity: 0.85;
}

.fs-nav__menu-link[aria-current="page"] {
  opacity: 1;
  color: var(--accent);
}

/* --- the skip link ------------------------------------------------------- */

/*
 * Off-screen rather than \`display: none\`: a hidden element is not focusable, and
 * a skip link that cannot be focused is not a skip link.
 */
.fs-skip {
  position: absolute;
  inset-block-start: -100px;
  inset-inline-start: 1rem;
  z-index: 100;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  background: var(--accent-fill);
  color: var(--accent-text);
  font-family: var(--font-mono, ui-monospace), ui-monospace, monospace;
  font-size: clamp(0.83rem, 0.8rem + 0.15vw, 0.94rem);
  letter-spacing: 0.18em;
  text-transform: uppercase;
  text-decoration: none;
  transition: inset-block-start 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.fs-skip:focus { inset-block-start: 1rem; }

/* --- focus, and the small-width switch ----------------------------------- */

.fs-nav :focus-visible,
.fs-nav__dialog :focus-visible {
  outline: 2.5px solid var(--accent);
  outline-offset: 3px;
  border-radius: 2px;
}

@media (max-width: 820px) {
  .fs-nav__links { display: none; }
  .fs-nav__toggle { display: inline-flex; }
  /* The toggle lives here and must always be reachable, scroll direction
     notwithstanding. */
  .fs-nav[data-hidden="true"] { transform: translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  .fs-nav,
  .fs-nav__link,
  .fs-nav__link::after,
  .fs-nav__toggle-glyph span,
  .fs-skip { transition: none; }
}
`;

/** `/` must match exactly; every other route also owns its subtree. */
function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Nav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  // Hidden while scrolling down past the fold, shown again on any upward
  // scroll or near the top. CSS cancels this under 820px, where the bar's own
  // toggle is the only way to reach the menu and must stay reachable.
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      // A small dead zone (24px) before hiding, so a jitter of a pixel or two
      // near the top doesn't flicker the bar.
      setHidden(y > lastY && y > 24);
      lastY = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // `close()` rather than `setOpen(false)` everywhere: the dialog's own `close`
  // event is the single point where state is synced, so Escape, the backdrop,
  // the close button and a route change all take exactly the same path out.
  const closeMenu = useCallback(() => dialogRef.current?.close(), []);

  const openMenu = useCallback(() => {
    dialogRef.current?.showModal();
    setOpen(true);
  }, []);

  // Navigating with the menu open should not leave it open over the new page.
  useEffect(() => {
    if (dialogRef.current?.open) dialogRef.current.close();
  }, [pathname]);

  // The one thing `showModal()` does not do. Without this the page behind the
  // top layer scrolls under a touch drag, which on a phone reads as the menu
  // sliding around.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <style href="fs-nav" precedence="medium" dangerouslySetInnerHTML={{ __html: NAV_CSS }} />

      <header
        className="fs-nav"
        data-scrolled={scrolled ? 'true' : 'false'}
        data-hidden={hidden && !open ? 'true' : 'false'}
      >
        {/* First focusable thing in the header, and so on the page. */}
        <a className="fs-skip" href="#main">
          Skip to content
        </a>

        <div className="fs-nav__bar">
          <Link href="/" className="fs-nav__brand" aria-label={`${SITE.name}, home`}>
            <Logo variant="mark" size={72} />
          </Link>

          <nav className="fs-nav__links" aria-label="Primary">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="fs-nav__link"
                aria-current={isActive(pathname, item.href) ? 'page' : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <button
            ref={toggleRef}
            type="button"
            className="fs-nav__toggle"
            aria-expanded={open}
            aria-controls="fs-nav-menu"
            onClick={() => (open ? closeMenu() : openMenu())}
          >
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            <span className="fs-nav__toggle-glyph" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>

        <dialog
          id="fs-nav-menu"
          ref={dialogRef}
          className="fs-nav__dialog"
          aria-label="Site menu"
          onClose={() => {
            setOpen(false);
            // The browser restores focus to the opener by itself in current
            // engines, but not in every one that supports showModal(), and a
            // menu that dumps focus back to <body> is a menu you cannot use
            // twice with a keyboard.
            toggleRef.current?.focus();
          }}
          // A click whose target is the dialog element itself landed on the
          // backdrop: the panel fills the box, so nothing else can produce it.
          onClick={(event) => {
            if (event.target === dialogRef.current) closeMenu();
          }}
        >
          <div className="fs-nav__panel">
            <div className="fs-nav__panel-head">
              <Logo variant="mark" size={72} />
              <button type="button" className="fs-nav__close" onClick={closeMenu} autoFocus>
                <span className="sr-only">Close menu</span>
                <span aria-hidden="true">&times;</span>
              </button>
            </div>

            <nav className="fs-nav__menu" aria-label="Primary">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="fs-nav__menu-link"
                  aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </dialog>
      </header>
    </>
  );
}
