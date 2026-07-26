/**
 * The small bilingual rule that opens every section.
 *
 *     ---  DAWN ಮುಂಜಾನೆ   Walk the farmhouse
 *
 * A short rule, then the phase word in turmeric mono uppercase, then the same
 * word in Kannada, then the section's own label in the display serif. Ported
 * from the original's `SectionMarker`, with one change that is the reason the
 * component exists at all rather than being a heading with a rule stuck on it:
 * THE PHASE PART IS LIVE. It says DAWN at dawn and NIGHT at night, so every
 * section quietly restates the concept the whole site is built on.
 *
 * HOW IT STAYS A SERVER COMPONENT. Reading `useThemePhase()` would make this a
 * client component, and it appears at the head of every section of every page,
 * so that one hook would drag most of the site's markup into the client bundle.
 * Instead all four phase words are rendered into the server HTML and the
 * cascade picks one, keyed off the `data-phase` attribute the boot script writes
 * on `<html>` before first paint. No JavaScript, no hydration, no flash of the
 * wrong hour for a visitor who arrives at night. This is the same trick
 * `globals.css` uses for phase-conditional prose, with its own attribute name so
 * the two rule sets cannot collide.
 *
 * The four hidden variants cost nothing in the accessibility tree because the
 * whole phase group is `aria-hidden`. That is not a shortcut: the time control
 * already announces the hour, and a screen reader that heard "dawn" again at the
 * top of all six sections of a page would be hearing decoration read as content.
 * The accessible content of this component is the label, and only the label.
 *
 * PINNING A MARKER. Pass `code` (and `kannada`) to freeze the left-hand words,
 * which is what the seasonal markers in `content/manifest` need: HARVEST ಸುಗ್ಗಿ
 * is a season, not an hour, and it must not drift to NOON at midday.
 */

import { PALETTES, PHASES } from '@/lib/theme/palettes';

const MARKER_CSS = `
.fs-marker {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  color: var(--ink);
}

.fs-marker__rule {
  flex: none;
  width: clamp(1.5rem, 4vw, 3rem);
  height: 1px;
  background: currentcolor;
  opacity: 0.4;
}

.fs-marker__phase {
  display: inline-flex;
  align-items: baseline;
  gap: 0.5rem;
  font-family: var(--font-mono, ui-monospace), ui-monospace, "SFMono-Regular", Menlo, monospace;
}

.fs-marker__slot {
  display: none;
  align-items: baseline;
  gap: 0.5rem;
}

/*
 * One of the four, decided by the cascade. Listed rather than generated because
 * an attribute-to-attribute match is not something a selector can express.
 */
html[data-phase="dawn"] .fs-marker__slot[data-fs-marker-phase="dawn"],
html[data-phase="noon"] .fs-marker__slot[data-fs-marker-phase="noon"],
html[data-phase="dusk"] .fs-marker__slot[data-fs-marker-phase="dusk"],
html[data-phase="night"] .fs-marker__slot[data-fs-marker-phase="night"] {
  display: inline-flex;
}

/*
 * Floor. If \`data-phase\` is ever missing (a stale document, a test harness
 * rendering the component on its own) the marker shows dawn rather than showing
 * nothing at all, matching the server snapshot the rest of the theme uses.
 */
html:not([data-phase]) .fs-marker__slot[data-fs-marker-phase="dawn"] {
  display: inline-flex;
}

/* A pinned marker has no alternatives to choose between. */
.fs-marker__slot[data-fs-marker-pinned="true"] { display: inline-flex; }

.fs-marker__code {
  font-size: clamp(0.83rem, 0.8rem + 0.15vw, 0.94rem);
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: var(--accent);
}

.fs-marker__kannada {
  font-size: clamp(0.83rem, 0.8rem + 0.15vw, 0.94rem);
  letter-spacing: 0.04em;
  opacity: 0.72;
}

.fs-marker__label {
  font-family: var(--font-display, Georgia), Georgia, "Times New Roman", serif;
  font-size: clamp(1.2rem, 1.1rem + 0.5vw, 1.55rem);
  letter-spacing: -0.01em;
}

/* Below this the label wants the whole line to itself or it sets ragged. */
@media (max-width: 480px) {
  .fs-marker__label { flex-basis: 100%; }
}
`;

export type SectionMarkerProps = {
  /** The section's own name. The only thing here a screen reader is given. */
  label: string;
  /**
   * Pins the left-hand word instead of following the hour. Uppercase, because
   * that is how it is set and there is no point lowercasing it to transform it
   * back.
   */
  code?: string;
  /** The Kannada for a pinned `code`. Ignored unless `code` is given. */
  kannada?: string;
  className?: string;
};

export default function SectionMarker({
  label,
  code,
  kannada,
  className = '',
}: SectionMarkerProps) {
  return (
    <>
      <style
        href="fs-section-marker"
        precedence="medium"
        dangerouslySetInnerHTML={{ __html: MARKER_CSS }}
      />
      <div className={`fs-marker ${className}`.trim()}>
        <span className="fs-marker__rule" aria-hidden="true" />
        <span className="fs-marker__phase" aria-hidden="true">
          {code === undefined ? (
            PHASES.map((phase) => (
              <span key={phase} className="fs-marker__slot" data-fs-marker-phase={phase}>
                <span className="fs-marker__code">{PALETTES[phase].label.toUpperCase()}</span>
                <span className="fs-marker__kannada" lang="kn">
                  {PALETTES[phase].kannada}
                </span>
              </span>
            ))
          ) : (
            <span className="fs-marker__slot" data-fs-marker-pinned="true">
              <span className="fs-marker__code">{code}</span>
              {kannada !== undefined && (
                <span className="fs-marker__kannada" lang="kn">
                  {kannada}
                </span>
              )}
            </span>
          )}
        </span>
        <span className="fs-marker__label">{label}</span>
      </div>
    </>
  );
}
