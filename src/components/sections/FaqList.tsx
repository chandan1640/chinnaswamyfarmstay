/**
 * The questions guests actually ask, as a disclosure list.
 *
 * NATIVE `<details>` AND `<summary>`, NOT A CUSTOM ACCORDION. The browser
 * already gives this the correct role, the correct expanded state, keyboard
 * operation with Enter and Space, and find-in-page that opens a closed panel to
 * reveal a match. A hand-rolled version with `aria-expanded` and an onClick is
 * more code that does less, and it would make this whole section a client
 * component for no gain. The only thing given up is an animated height, which is
 * not worth a hydration boundary on the page a worried guest reads.
 *
 * The `+` is `aria-hidden`: `<summary>` already announces its own state, so a
 * screen reader that also read the glyph would say "expanded, plus".
 *
 * FOUR OF THE SEVEN ANSWERS ARE PLACEHOLDERS, and the three that matter most for
 * safety are among them: access for children and elders, dogs, and meals. They
 * render as "not confirmed yet, ask before you book" with a badge, which is the
 * honest answer. The original site's version of this list had confident answers
 * to all of them, including one about ramps to the verandah that a later brief
 * mistook for a confirmed fact. A wrong answer here is somebody stranded on
 * arrival.
 *
 * A server component.
 */

import { faqs } from '@/content/manifest';

import { FactText } from './Fact';

export default function FaqList() {
  return (
    <div className="mt-[var(--space-xl)] max-w-[var(--measure)]">
      {faqs.map((faq) => (
        <details
          key={faq.q}
          className="group border-b"
          style={{ borderColor: 'var(--hairline)' }}
        >
          <summary
            className="flex cursor-pointer list-none items-baseline justify-between gap-[var(--space-s)] py-[var(--space-s)] font-[family-name:var(--font-display)] text-[var(--step-1)] [&::-webkit-details-marker]:hidden"
          >
            {faq.q}
            <span
              aria-hidden="true"
              className="shrink-0 font-mono text-[var(--step-1)] leading-none text-accent transition-transform duration-[var(--dur-fast)] group-open:rotate-45"
            >
              +
            </span>
          </summary>

          <p className="pb-[var(--space-m)] text-ink-muted">
            <FactText fact={faq.a} />
          </p>
        </details>
      ))}
    </div>
  );
}
