/**
 * The viewer's chrome, rebuilt as real buttons.
 *
 * Photo Sphere Viewer ships a navbar, and we turn it off (`navbar: false`).
 * Its buttons are divs with click handlers, they cannot be reached with a
 * keyboard outside fullscreen, and they are styled from a stylesheet we do not
 * own, which on this site means they would be the only things on the page that
 * do not change colour with the light.
 *
 * So: `button` elements, aria labels, theme tokens, and one extra affordance
 * that the library has no equivalent for. The tour links live in the panorama as
 * DOM markers positioned by a 2D renderer; a keyboard user cannot tab to a thing
 * whose position is a matrix transform. The visually hidden nav at the bottom is
 * the same graph as a plain list of buttons, so the entire property is walkable
 * without a pointer. It becomes visible on focus, because a sighted keyboard
 * user needs to see where the focus ring went.
 *
 * Everything sits on `--fs-surface` with `--fs-text` on top. That pair is the
 * one the contrast tests assert at 4.5:1 in all four phases. Text laid directly
 * over the panorama scrim is not, and must not be used here.
 */

'use client';

import type { ReactNode } from 'react';

export type PanoramaControlLink = {
  nodeId: string;
  /** The authored link label, for example "Up to the verandah". */
  label: string;
  /** Name of the node being linked to, announced after the label. */
  targetName: string;
};

export type PanoramaControlsProps = {
  /** Name of the viewpoint on screen. Used to disambiguate the aria labels. */
  nodeName: string;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onRecentre: () => void;
  onToggleFullscreen: () => void;
  fullscreen: boolean;
  /** Outgoing links from the node on screen. Omit when there is no tour. */
  links?: PanoramaControlLink[];
  onGoToNode?: (nodeId: string) => void;
};

const BUTTON_CLASS =
  'flex h-10 w-10 items-center justify-center rounded-full border border-hairline-strong ' +
  // No colour transition anywhere in here on purpose: every one of these
  // utilities resolves to a --fs-* custom property that the theme loop rewrites
  // each frame, and a transition would chase it and smear.
  'bg-surface text-ink ' +
  'hover:bg-accent-fill hover:text-accent-text focus-visible:bg-accent-fill focus-visible:text-accent-text ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

function ControlButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" className={BUTTON_CLASS} aria-label={label} onClick={onClick}>
      {children}
    </button>
  );
}

/** All icons draw with `currentColor`, so they follow the button's text token. */
const iconProps = {
  viewBox: '0 0 24 24',
  width: 20,
  height: 20,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
} as const;

export default function PanoramaControls({
  nodeName,
  onZoomIn,
  onZoomOut,
  onRecentre,
  onToggleFullscreen,
  fullscreen,
  links,
  onGoToNode,
}: PanoramaControlsProps) {
  return (
    <>
      <div
        role="group"
        aria-label={`View controls for ${nodeName}`}
        className="absolute right-3 bottom-3 z-20 flex gap-2"
      >
        <ControlButton label={`Zoom out of ${nodeName}`} onClick={onZoomOut}>
          <svg {...iconProps}>
            <circle cx="11" cy="11" r="7" />
            <path d="M8 11h6M20 20l-4.3-4.3" />
          </svg>
        </ControlButton>

        <ControlButton label={`Zoom into ${nodeName}`} onClick={onZoomIn}>
          <svg {...iconProps}>
            <circle cx="11" cy="11" r="7" />
            <path d="M8 11h6M11 8v6M20 20l-4.3-4.3" />
          </svg>
        </ControlButton>

        <ControlButton label={`Face the original direction in ${nodeName}`} onClick={onRecentre}>
          <svg {...iconProps}>
            <path d="M12 3a9 9 0 1 0 8.5 6" />
            <path d="M21 3v6h-6" />
          </svg>
        </ControlButton>

        <ControlButton
          label={
            fullscreen
              ? `Leave full screen for ${nodeName}`
              : `Show ${nodeName} full screen`
          }
          onClick={onToggleFullscreen}
        >
          {fullscreen ? (
            <svg {...iconProps}>
              <path d="M9 4v5H4M20 9h-5V4M4 15h5v5M15 20v-5h5" />
            </svg>
          ) : (
            <svg {...iconProps}>
              <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
            </svg>
          )}
        </ControlButton>
      </div>

      {links && links.length > 0 && onGoToNode ? (
        <nav
          aria-label={`Walk on from ${nodeName}`}
          className="sr-only focus-within:not-sr-only focus-within:absolute focus-within:inset-x-3 focus-within:bottom-16 focus-within:z-20 focus-within:rounded-sm focus-within:border focus-within:border-hairline-strong focus-within:bg-surface focus-within:p-3"
        >
          <ul className="flex flex-wrap gap-2">
            {links.map((link) => (
              <li key={link.nodeId}>
                <button
                  type="button"
                  onClick={() => onGoToNode(link.nodeId)}
                  className="rounded-sm border border-hairline-strong bg-surface px-3 py-2 text-sm text-ink hover:bg-accent-fill hover:text-accent-text focus-visible:bg-accent-fill focus-visible:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {link.label}
                  <span className="sr-only">, to {link.targetName}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </>
  );
}
