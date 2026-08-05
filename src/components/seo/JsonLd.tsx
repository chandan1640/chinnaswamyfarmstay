/**
 * One `<script type="application/ld+json">`, wherever a route needs one.
 *
 * WHY IT IS A COMPONENT. Six routes now emit structured data, and the alternative
 * is six copies of a `dangerouslySetInnerHTML` line. `dangerouslySetInnerHTML` is
 * exactly the expression that should appear once in a codebase and be read
 * carefully, not copied five times and skimmed.
 *
 * WHY `<` IS ESCAPED. Inside a `<script>` the HTML parser is still watching for
 * `</script>`, and it does not care that it is in the middle of a JSON string. So
 * any content carrying that sequence would close the tag early and the rest of the
 * payload would land in the document as markup. `<` is the same character to
 * every JSON parser and invisible to the HTML one.
 *
 * Nothing on this site currently contains a `<`: every string comes from
 * `src/content`, written by hand. This is here because the day one does, the
 * failure is a broken page and an injection point rather than a typo, and the
 * escape costs one `replace` at render time on a static page.
 */

/**
 * `data` is nullable because `breadcrumbJsonLd` returns null for a path with no
 * nav entry. Absorbing that here keeps the guard out of every call site, and
 * rendering nothing is the right answer: an empty `<script>` is a parse error
 * for whatever reads it.
 */
export default function JsonLd({ data }: { data: object | null }) {
  if (data === null) return null;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
