/**
 * How to reach the farm and the people who run it.
 *
 * The address, phone, WhatsApp (same number), coordinates and maps link are all
 * owner-confirmed (July 2026). There is no email row: no public inbox exists,
 * and a fabricated address behind a `mailto:` would route real enquiries to
 * nobody.
 *
 * The map is a LINK, never an embedded iframe. A Google Maps embed loads
 * third-party script and sets cookies on a page that otherwise sets none, for
 * a rectangle most visitors will not touch.
 *
 * WHY THERE IS NO ENQUIRY FORM. The original site had one, posting to a
 * Formspree endpoint whose id was the string "your-form-id". There is no
 * backend and no account, and a contact form that silently emails nobody is
 * strictly worse than an address. Booking goes to Airbnb, where the calendar and
 * the price are the live ones.
 *
 * A server component.
 */

import { CONTACT } from '@/content/site';

/**
 * One labelled contact line, linked with the given URI scheme.
 * Spaces are legal in a `tel:` value but confuse some dialers, so they are
 * stripped from the href and kept in the label.
 */
function ContactLine({
  label,
  value,
  scheme,
}: {
  label: string;
  value: string;
  scheme: 'tel' | 'mailto';
}) {
  return (
    <div className="border-b py-[var(--space-xs)] last:border-transparent" style={{ borderColor: 'var(--hairline)' }}>
      <dt className="eyebrow">{label}</dt>
      <dd className="mt-[var(--space-3xs)]">
        <a href={`${scheme}:${value.replace(/\s+/g, '')}`} className="text-accent underline">
          {value}
        </a>
      </dd>
    </div>
  );
}

export default function ContactPanel() {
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
          {CONTACT.addressLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </dd>
      </div>

      <div className="border-b py-[var(--space-xs)]" style={{ borderColor: 'var(--hairline)' }}>
        <dt className="eyebrow">On the map</dt>
        <dd className="mt-[var(--space-3xs)]">
          <a
            href={CONTACT.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent underline"
          >
            Open the gate in Google Maps
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </dd>
      </div>

      <ContactLine label="Phone" value={CONTACT.phone} scheme="tel" />
      <ContactLine label="WhatsApp" value={CONTACT.whatsapp} scheme="tel" />
    </dl>
  );
}
