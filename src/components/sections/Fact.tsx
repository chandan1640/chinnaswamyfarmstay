/**
 * How an unconfirmed fact looks on the page.
 *
 * `content/facts.ts` wraps every claim on this site with its provenance, and the
 * whole point of that machinery is lost if the rendering layer treats a
 * `placeholder` exactly like a `verified`. So a placeholder renders its value
 * followed by a small badge, visibly, on the live site.
 *
 * THAT IS DELIBERATE AND IT IS NOT A DEBUG AID. The previous rebuild shipped
 * invented facts that read exactly like real ones and nobody caught them for
 * three quarters of a project. The correction is not a code comment or a report
 * nobody runs: it is the owner opening their own site and seeing precisely which
 * sentences are still waiting on them. Hiding these badges in production would
 * reintroduce the original failure with extra steps.
 *
 * WHAT IS NOT RENDERED: the `note`. Notes are instructions to the owner ("Supply
 * the gate coordinates, read off a phone standing at the gate"), and a guest
 * reading the page has no use for them. They are not in the DOM at all, not even
 * screen-reader-only, because a visually hidden note is still announced aloud to
 * exactly the visitors least able to skip it. `node scripts/list-placeholders.mjs`
 * is where the notes live.
 *
 * Server components with no state. Nothing here is interactive.
 */

import { isPlaceholder, type Fact } from '@/content/facts';

/**
 * The badge itself, for callers that render a fact's value themselves.
 *
 * `fs-flag` is the marker the stylesheet counts (see `.fs-flag` in
 * `globals.css`) to number every unconfirmed fact on the page in document
 * order, with no JavaScript and no counter threaded through the dozen
 * components that can render one of these.
 */
export function Provisional() {
  return (
    <span className="provisional fs-flag">
      {/* Said in the guest's terms, not the owner's: this is a caveat on the
          claim, not a task label. */}
      Not confirmed
    </span>
  );
}

/**
 * A fact's value, with the badge appended when it is a placeholder.
 *
 * Returns a fragment rather than an element so the caller decides the tag. A
 * fact appears inside headings, list items and paragraphs, and wrapping it in a
 * `<span>` here would put an inline box inside a `<h2>` for no reason.
 */
export function FactText({ fact }: { fact: Fact<string> }) {
  if (!isPlaceholder(fact)) return <>{fact.value}</>;

  return (
    <>
      {fact.value} <Provisional />
    </>
  );
}

/**
 * A whole paragraph of fact. The badge sits at the end of the last sentence,
 * which is where a reader is when they need it.
 */
export function FactParagraph({
  fact,
  className,
}: {
  fact: Fact<string>;
  className?: string;
}) {
  return (
    <p className={className}>
      <FactText fact={fact} />
    </p>
  );
}
