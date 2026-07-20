/**
 * The foot of every page: where the farm is, how to reach it, and the two
 * listings. Quiet and typographic, as the original was.
 *
 * READ THIS BEFORE ADDING A LINE TO IT. Almost nothing in a farm-stay footer is
 * knowable from an Airbnb listing, and almost everything in this one is
 * therefore a `placeholder`: the postal address, the phone number, the email,
 * the coordinates, the Instagram handle. The previous rebuild ran on a recovered
 * content file whose invented address and phone number (`+91 90000 00000`) read
 * as real, and it got three quarters of the way to launch on them. So:
 *
 *   Every factual field arrives here as a `Fact` and is rendered through
 *   `FactText`, which marks a placeholder with a dotted underline, a `title`
 *   carrying the instruction to the owner, and a screen-reader "to be
 *   confirmed". Nothing is quietly dropped, because "step-free access: to be
 *   confirmed" is something a guest can act on and silence reads as "no".
 *
 *   AN UNCONFIRMED VALUE IS NEVER MADE INTO A LINK. `mailto:` and `tel:` are
 *   only emitted for a `verified` address or number; a placeholder renders as
 *   text. A link that opens a mail client addressed to "Email address to be
 *   confirmed" is worse than no link, and a phone link is worse still: it dials.
 *
 *   THERE IS NO MAP LINK. Not one built from coordinates, and not one built from
 *   the address. `CONTACT.mapsUrl` is an empty placeholder precisely so that it
 *   renders as nothing rather than as a link pointing at open country. Do not
 *   reconstruct it from `CONTACT.coordinates`: those are unconfirmed too, and
 *   Airbnb deliberately offsets an unbooked listing's pin.
 *
 * The phase legend at the bottom is the one decorative thing here, ported from
 * the original. It names the four hours in English and Kannada with a swatch of
 * each sky, which is the site's whole concept stated once, at the end, for
 * anyone who scrolled past it without noticing.
 */

import Link from 'next/link';

import Logo from '@/components/brand/Logo';
import AirbnbCta from '@/components/ui/AirbnbCta';
import { isPlaceholder, type Fact } from '@/content/facts';
import { HOUSES, HOUSE_ORDER } from '@/content/houses';
import { NAV } from '@/content/nav';
import { CONTACT, SITE } from '@/content/site';
import { PALETTES, PHASES } from '@/lib/theme/palettes';

const FOOTER_CSS = `
.fs-footer {
  position: relative;
  z-index: 1;
  /* Opaque paper, not a wash. The sky is the page background everywhere else;
     the footer is the one place the site puts its feet on the ground. */
  background-color: var(--paper);
  border-block-start: 1px solid var(--hairline);
  color: var(--ink);
}

.fs-footer__inner {
  display: grid;
  /* Book gets extra share, not an equal 1fr: "Prakruthi Nilaya" is the
     longest house name and needs the room to stay one line (see
     .fs-footer__ctas .fs-cta below) so its pill doesn't wrap and balloon
     taller than the one above it. */
  grid-template-columns: 1.6fr 1fr 1fr 1.3fr;
  gap: 4rem 2.5rem;
  width: 100%;
  max-width: 1320px;
  margin-inline: auto;
  padding-inline: clamp(1.2rem, 5vw, 4rem);
  padding-block: 6rem 4rem;
}

.fs-footer__brand {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 34ch;
}

.fs-footer__tagline {
  font-family: var(--font-display, Georgia), Georgia, serif;
  font-size: clamp(1.2rem, 1.1rem + 0.5vw, 1.55rem);
  line-height: 1.25;
}

.fs-footer__meta {
  font-family: var(--font-mono, ui-monospace), ui-monospace, monospace;
  font-size: clamp(0.83rem, 0.8rem + 0.15vw, 0.94rem);
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--ink-muted);
}

.fs-footer__col {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 0;
}

.fs-footer__heading {
  margin-block-end: 0.5rem;
  font-family: var(--font-mono, ui-monospace), ui-monospace, monospace;
  font-size: clamp(0.83rem, 0.8rem + 0.15vw, 0.94rem);
  font-weight: 500;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--accent);
}

.fs-footer__address {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-block-end: 0.5rem;
  font-style: normal;
  font-size: clamp(0.83rem, 0.8rem + 0.15vw, 0.94rem);
  line-height: 1.25;
  color: var(--ink-muted);
}

.fs-footer__list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0;
  list-style: none;
}

.fs-footer__link {
  width: fit-content;
  color: inherit;
  text-decoration: none;
  transition: color 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.fs-footer__link:hover,
.fs-footer__link:focus-visible { color: var(--accent); }

.fs-footer :focus-visible {
  outline: 2.5px solid var(--accent);
  outline-offset: 3px;
  border-radius: 2px;
}

/*
 * The provisional marker. A dotted underline is the long-standing convention
 * for "there is more to know about this word", it survives being read on a
 * phone, and it does not shout. \`text-decoration-color\` rather than a border so
 * it follows the text through a line wrap.
 */
.fs-footer__provisional {
  text-decoration: underline dotted;
  text-decoration-color: var(--accent-fill);
  text-underline-offset: 0.25em;
  text-decoration-thickness: 1px;
  cursor: help;
}

.fs-footer__ctas {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.75rem;
}

/* Kept to one line: a wrapped label on a 999px border-radius pill balloons
   into a tall capsule, which then sits taller than its sibling pill above
   and reads as the column being misaligned rather than as two equal CTAs. */
.fs-footer__ctas .fs-cta {
  white-space: nowrap;
}

.fs-footer__legend {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding-block-start: 2.5rem;
  border-block-start: 1px solid var(--hairline);
}

.fs-footer__legend-title {
  font-family: var(--font-mono, ui-monospace), ui-monospace, monospace;
  font-size: clamp(0.83rem, 0.8rem + 0.15vw, 0.94rem);
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--accent);
}

.fs-footer__phases {
  display: flex;
  flex-wrap: wrap;
  gap: 2.5rem;
  padding: 0;
  list-style: none;
}

.fs-footer__phase {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.fs-footer__swatch {
  flex: none;
  width: 1.4rem;
  height: 1.4rem;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px var(--hairline);
}

.fs-footer__phase-label {
  font-family: var(--font-mono, ui-monospace), ui-monospace, monospace;
  font-size: clamp(0.83rem, 0.8rem + 0.15vw, 0.94rem);
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.fs-footer__phase-kannada {
  font-size: clamp(0.83rem, 0.8rem + 0.15vw, 0.94rem);
  color: var(--ink-muted);
}

.fs-footer__base {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  width: 100%;
  max-width: 1320px;
  margin-inline: auto;
  padding-inline: clamp(1.2rem, 5vw, 4rem);
  /* The time control is fixed to the bottom of the viewport. This is the
     clearance that keeps it off the last line. */
  padding-block: 1.5rem clamp(4.5rem, 10vw, 6rem);
  border-block-start: 1px solid var(--hairline);
  font-family: var(--font-mono, ui-monospace), ui-monospace, monospace;
  font-size: clamp(0.83rem, 0.8rem + 0.15vw, 0.94rem);
  letter-spacing: 0.18em;
  color: var(--ink-muted);
}

@media (max-width: 900px) {
  .fs-footer__inner { grid-template-columns: 1fr 1fr; }
  .fs-footer__brand { grid-column: 1 / -1; }
}

@media (max-width: 520px) {
  .fs-footer__inner { grid-template-columns: 1fr; }
  .fs-footer__phases { gap: 1.5rem; }
}

@media (prefers-reduced-motion: reduce) {
  .fs-footer__link { transition: none; }
}
`;

/**
 * Renders a fact, and says so when it is not one yet.
 *
 * The `title` carries the owner's instruction verbatim, so hovering the dotted
 * text on the live site says exactly what is needed. That is deliberate: the
 * person most likely to read this footer closely is the person who can fix it.
 */
function FactText({ fact }: { fact: Fact<string> }) {
  if (!isPlaceholder(fact)) return <>{fact.value}</>;
  return (
    <span className="fs-footer__provisional fs-flag" title={fact.note}>
      {fact.value}
      <span className="sr-only"> (to be confirmed)</span>
    </span>
  );
}

/*
 * Widened on purpose. Every one of these is a `Placeholder` today, and reading
 * `CONTACT.email` directly would narrow to that literal type, making the
 * `verified` branch below unreachable and a type error. Declaring them as
 * `Fact` keeps both branches alive, so the day the owner supplies a real email
 * address the footer starts linking it with no other edit.
 */
const ADDRESS: Fact<string[]> = CONTACT.addressLines;
const EMAIL: Fact<string> = CONTACT.email;
const PHONE: Fact<string> = CONTACT.phone;
const COORDINATES: Fact<string> = CONTACT.coordinates;

export default function Footer() {
  /*
   * Every page here is statically generated, so this is the build year rather
   * than today's. That is the correct trade: reading the clock at render time
   * would make the footer a client component or an uncacheable server one, and
   * a copyright year is not worth either.
   */
  const year = new Date().getFullYear();

  return (
    <>
      <style href="fs-footer" precedence="medium" dangerouslySetInnerHTML={{ __html: FOOTER_CSS }} />

      <footer className="fs-footer">
        <div className="fs-footer__inner">
          <div className="fs-footer__brand">
            <Logo variant="mark" size={64} />
            <p className="fs-footer__tagline">{SITE.tagline}</p>
            <p className="fs-footer__meta">{SITE.locality}</p>
          </div>

          <div className="fs-footer__col">
            <h2 className="fs-footer__heading">Find us</h2>
            <address className="fs-footer__address">
              {isPlaceholder(ADDRESS) ? (
                <span className="fs-footer__provisional fs-flag" title={ADDRESS.note}>
                  {ADDRESS.value.map((line) => (
                    <span key={line} style={{ display: 'block' }}>
                      {line}
                    </span>
                  ))}
                  <span className="sr-only"> (to be confirmed)</span>
                </span>
              ) : (
                ADDRESS.value.map((line) => <span key={line}>{line}</span>)
              )}
            </address>

            {/* Links only when the value is real. See the header comment. */}
            {isPlaceholder(EMAIL) ? (
              <span>
                <FactText fact={EMAIL} />
              </span>
            ) : (
              <a className="fs-footer__link" href={`mailto:${EMAIL.value}`}>
                {EMAIL.value}
              </a>
            )}

            {isPlaceholder(PHONE) ? (
              <span>
                <FactText fact={PHONE} />
              </span>
            ) : (
              <a className="fs-footer__link" href={`tel:${PHONE.value.replace(/[^\d+]/g, '')}`}>
                {PHONE.value}
              </a>
            )}
          </div>

          <nav className="fs-footer__col" aria-label="Footer">
            <h2 className="fs-footer__heading">Explore</h2>
            <ul className="fs-footer__list">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link className="fs-footer__link" href={item.href}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="fs-footer__col">
            <h2 className="fs-footer__heading">Book</h2>
            <div className="fs-footer__ctas">
              {HOUSE_ORDER.map((id) => (
                <AirbnbCta
                  key={id}
                  house={id}
                  variant="quiet"
                  label={HOUSES[id].shortName}
                  labelNamesHouse
                />
              ))}
            </div>
          </div>

          <div className="fs-footer__legend">
            <span className="fs-footer__legend-title">The Land at Every Hour</span>
            <ul className="fs-footer__phases">
              {PHASES.map((phase) => {
                const palette = PALETTES[phase];
                return (
                  <li key={phase} className="fs-footer__phase">
                    <span
                      className="fs-footer__swatch"
                      aria-hidden="true"
                      style={{
                        background: `linear-gradient(140deg, ${palette.skyTop}, ${palette.skyMid}, ${palette.skyBottom})`,
                      }}
                    />
                    <span className="fs-footer__phase-label">{palette.label}</span>
                    <span className="fs-footer__phase-kannada" lang="kn">
                      {palette.kannada}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="fs-footer__base">
          <p>
            © {year} {SITE.name}
          </p>
          {/* Not a map link, and never built into one. */}
          <p>
            <FactText fact={COORDINATES} />
          </p>
        </div>
      </footer>
    </>
  );
}
