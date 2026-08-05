/**
 * The document, and the four things that have to be true on every route.
 *
 * 1. THE SERVER NEVER READS A CLOCK. `<html>` goes out with `data-phase="dawn"`,
 *    always, matching `getServerPhaseSnapshot()`, the `@property` initial values
 *    in `theme.css` and the boot script's fallback. A server that rendered the
 *    real time of day would disagree with a client that read `sessionStorage`,
 *    and React would throw the whole tree away over it. The correct phase is
 *    applied before first paint by the inline script below, which is not React's
 *    business at all.
 *
 * 2. THE TIMER OUTLIVES NAVIGATION. `ThemeProvider` sits above everything, so
 *    the requestAnimationFrame loop is mounted once for the life of the tab.
 *    Route changes swap `{children}` underneath it and the nine second segment
 *    does not notice.
 *
 * 3. THE CHROME NEVER REMOUNTS. `Nav`, `TimeControl` and `Footer` are siblings
 *    of `{children}`, outside the region the router replaces. Rendering the time
 *    control inside a route would restart its countdown on every navigation,
 *    which a visitor reads as the site starting its day over each time they
 *    click a link.
 *
 * 4. `{children}` IS AN OPAQUE SLOT. It is passed through untouched, never
 *    mapped, cloned or inspected. Touching it would pull every page below into
 *    the client module graph and turn a statically rendered site into a client
 *    rendered one.
 *
 * CROSS-TRACK IMPORT CONTRACT. `Nav`, `Footer` and `TimeControl` belong to the
 * chrome track. The paths below are the ported positions of the original site's
 * `components/layout/Nav.tsx`, `components/layout/Footer.tsx` and
 * `theme/TimeControl.tsx`. If that track lands them elsewhere, these three
 * import lines are the only thing that has to change.
 */

import type { Metadata, Viewport } from 'next';
import { Fraunces, Hanken_Grotesk, IBM_Plex_Mono } from 'next/font/google';

import Footer from '@/components/layout/Footer';
import Nav from '@/components/layout/Nav';
import ThemeProvider from '@/components/theme/ThemeProvider';
import TimeControl from '@/components/theme/TimeControl';
import { OG_DEFAULT, OG_HEIGHT, OG_WIDTH } from '@/content/og';
import { SITE } from '@/content/site';
import { BOOT_SCRIPT } from '@/lib/theme/boot.generated';
import { PALETTES } from '@/lib/theme/palettes';

import './globals.css';

/**
 * Fraunces for display. A variable serif with a genuine italic (the hero's
 * second line is set in it) and an optical size axis, which is why `opsz` is
 * requested explicitly: `next/font` ships only the weight axis unless told
 * otherwise, and without it the `font-optical-sizing: auto` in `globals.css` is
 * a no-op and the 7.5rem hero renders with letterforms drawn for body copy.
 */
const fraunces = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  display: 'swap',
  variable: '--font-fraunces',
});

/** Hanken Grotesk for prose. Variable, so one file covers every weight used. */
const hanken = Hanken_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-hanken',
});

/**
 * IBM Plex Mono for eyebrows, section codes and button labels. Not a variable
 * font, so the weights have to be listed, and two is all the design uses: every
 * extra weight is another file on the critical path.
 */
const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-plex-mono',
});

export const metadata: Metadata = {
  /*
   * Every relative URL in every route's metadata (canonicals, `og:url`,
   * `og:image`) is resolved against this, which is why those can be written as
   * bare paths everywhere else. `new URL` throws on a malformed origin, so a
   * broken `SITE.url` fails the build rather than shipping relative canonicals.
   */
  metadataBase: new URL(SITE.url),
  title: {
    default: SITE.name,
    /**
     * Applied to child segments that set a plain string title. Routes whose SEO
     * title already names the property pass `standalone: true` to `pageMetadata`
     * and arrive as `title.absolute` instead, so the property is never named
     * twice in one tab.
     */
    template: `%s · ${SITE.name}`,
  },
  description: SITE.tagline,
  applicationName: SITE.name,
  /*
   * Site-level fallback only. Every real route replaces this entire object
   * through `pageMetadata`, because Next merges metadata shallowly and a page
   * that sets `openGraph` at all discards the parent's `siteName` with it.
   */
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    locale: SITE.locale,
    title: SITE.name,
    description: SITE.tagline,
    url: '/',
    /*
     * The routes that are not routes still get shared: a 404 pasted into a chat,
     * an error page caught by a crawler. They inherit this card rather than
     * unfurling as a bare grey rectangle.
     */
    images: [
      { url: OG_DEFAULT.url, width: OG_WIDTH, height: OG_HEIGHT, alt: OG_DEFAULT.alt },
    ],
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
  /*
   * Search Console is verified by DNS TXT on chinnaswamyfarm.in, which survives
   * a redeploy and does not put a token in the repository. If that is ever
   * swapped for the meta-tag method, the key goes here:
   *   verification: { google: '<token>' },
   */
  /*
   * Safari autolinks any run of digits it reads as a number or an address, so
   * "about 54km from the airport" and "B. Hosahalli, Sarjapura" both turn blue
   * and tappable in the middle of a sentence. The one real phone number on this
   * site is already a deliberate `tel:` link in the footer and the contact
   * panel, so nothing is lost by turning the guessing off.
   */
  formatDetection: { telephone: false, address: false },
};

export const viewport: Viewport = {
  /**
   * The browser reads this once, at load, and cannot be told about the other
   * three palettes, so it gets the one the page is guaranteed to start on. Not a
   * literal: it is the same object `theme.css` and the boot script were
   * generated from.
   */
  themeColor: PALETTES.dawn.paper,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang={SITE.lang}
      data-phase="dawn"
      className={`${fraunces.variable} ${hanken.variable} ${plexMono.variable}`}
      /*
       * The boot script rewrites `data-phase`, `style` and `color-scheme` on this
       * element before React hydrates. That is the entire point of it, and it is
       * also, to React's diffing, an unexplained mismatch on the root element.
       * Suppressing it here is narrower than it looks: it covers this element's
       * own attributes, not its subtree.
       */
      suppressHydrationWarning
    >
      <head>
        {/*
         * BLOCKING and INLINE, on purpose, and the only script on this site that
         * is either. Parsing stops here, the correct palette is written onto
         * <html>, and only then does the document paint. Deferred, this would be
         * a page that visibly starts at dawn and jumps to night. It cannot
         * throw: the generator wraps the whole body in try/catch.
         */}
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>
        <ThemeProvider>
          {/*
           * `Nav` renders the skip link to `#main` as its own first child, so it
           * is the first focusable element in the document. There is deliberately
           * no second one here: two tab stops saying "skip to content" is worse
           * than one, and the nav is the component that knows how tall the bar it
           * is skipping past happens to be.
           *
           * `SkyLayer` is rendered above this by `ThemeProvider` but is a
           * `pointer-events: none` decoration with nothing focusable in it, so it
           * does not get in front of the skip link.
           */}
          <Nav />
          {/*
           * The skip link's target, and the only landmark the router swaps.
           * Everything around it is a sibling, so navigating does not remount the
           * nav, the dial or the footer.
           */}
          <main id="main">{children}</main>
          <Footer />
          <TimeControl />
        </ThemeProvider>
      </body>
    </html>
  );
}
