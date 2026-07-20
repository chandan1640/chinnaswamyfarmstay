/**
 * How to reach the farm and the people who run it.
 *
 * EVERY FIELD IN HERE IS CURRENTLY A PLACEHOLDER, and that is the honest state of
 * the project rather than an oversight: nobody has been told the postal address,
 * and the phone number in the recovered snapshot was `+91 90000 00000`, which is
 * what a demo file uses when it has none either.
 *
 * TWO RENDERING RULES FOLLOW FROM THAT, and both are deliberate:
 *
 *   A placeholder contact is NOT wrapped in `tel:` or `mailto:`. "Phone number
 *   to be confirmed" behind a `tel:` link is a link that dials nothing, and on a
 *   phone it is a link a guest will tap. Plain text with a badge tells the truth
 *   and cannot be actioned by mistake. The moment these become `verified`, the
 *   `href` appears, which is what the `isPlaceholder` branch below is for.
 *
 *   The map is a LINK, never an embedded iframe. A Google Maps embed loads
 *   third-party script and sets cookies on a page that otherwise sets none, for
 *   a rectangle most visitors will not touch. `CONTACT.mapsUrl` is deliberately
 *   an EMPTY placeholder, so the link is not rendered at all rather than
 *   rendered pointing nowhere.
 *
 * WHY THERE IS NO ENQUIRY FORM. The original site had one, posting to a
 * Formspree endpoint whose id was the string "your-form-id". There is no
 * backend and no account, and a contact form that silently emails nobody is
 * strictly worse than an address. Booking goes to Airbnb, where the calendar and
 * the price are the live ones.
 *
 * A server component.
 */

import { isPlaceholder, type Fact } from '@/content/facts';
import { CONTACT } from '@/content/site';

import { Provisional } from './Fact';

/**
 * One labelled contact line.
 *
 * `scheme` is the URI scheme to wrap a confirmed value in. Passing it for a
 * placeholder does nothing, by design: see the note above.
 */
function ContactLine({
  label,
  fact,
  scheme,
}: {
  label: string;
  fact: Fact<string>;
  scheme?: 'tel' | 'mailto';
}) {
  const provisional = isPlaceholder(fact);

  return (
    <div className="border-b py-[var(--space-xs)] last:border-transparent" style={{ borderColor: 'var(--hairline)' }}>
      <dt className="eyebrow">{label}</dt>
      <dd className="mt-[var(--space-3xs)]">
        {provisional || !scheme ? (
          <>
            {fact.value} {provisional ? <Provisional /> : null}
          </>
        ) : (
          <a
            // Spaces are legal in a `tel:` value but confuse some dialers, and a
            // confirmed number is the only thing that ever reaches this branch.
            href={`${scheme}:${fact.value.replace(/\s+/g, '')}`}
            className="text-accent underline"
          >
            {fact.value}
          </a>
        )}
      </dd>
    </div>
  );
}

export default function ContactPanel() {
  const address = CONTACT.addressLines;
  const maps = CONTACT.mapsUrl;
  const hasMapLink = maps.value.length > 0;

  return (
    <dl className="card mt-[var(--space-xl)] max-w-[34rem] gap-0">
      <div className="border-b py-[var(--space-xs)]" style={{ borderColor: 'var(--hairline)' }}>
        <dt className="eyebrow">Address</dt>
        <dd className="mt-[var(--space-3xs)]">
          {/*
           * Each line as its own block, not a comma-joined string: a postal
           * address is read line by line and copied line by line, and joining
           * them makes it one long run that nobody can paste into a form.
           */}
          {address.value.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
          {isPlaceholder(address) ? <Provisional /> : null}
        </dd>
      </div>

      <div className="border-b py-[var(--space-xs)]" style={{ borderColor: 'var(--hairline)' }}>
        <dt className="eyebrow">On the map</dt>
        <dd className="mt-[var(--space-3xs)]">
          {hasMapLink ? (
            <a
              href={maps.value}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline"
            >
              Open the gate in Google Maps
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            <>
              {CONTACT.coordinates.value} {isPlaceholder(CONTACT.coordinates) ? <Provisional /> : null}
            </>
          )}
        </dd>
      </div>

      <ContactLine label="Phone" fact={CONTACT.phone} scheme="tel" />
      <ContactLine label="WhatsApp" fact={CONTACT.whatsapp} scheme="tel" />
      <ContactLine label="Email" fact={CONTACT.email} scheme="mailto" />
    </dl>
  );
}
