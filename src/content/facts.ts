/**
 * Every factual claim on this site, and where it came from.
 *
 * WHY THIS EXISTS. The previous version of this site was rebuilt from a
 * recovered snapshot whose content file turned out to be demo placeholder text.
 * It read entirely plausibly: an address, coordinates to two decimal places, a
 * founding year, an acreage. All of it was invented, and it was three quarters
 * of the way into the new build before anyone noticed, because nothing in the
 * data distinguished a real fact from a convincing one.
 *
 * So facts are not bare strings here. Each one is wrapped with its provenance,
 * and the type system will not let you write one without saying where it came
 * from. A `placeholder` renders visibly as provisional and is listed by
 * `npm run facts`, so shipping one by accident takes deliberate effort rather
 * than mere forgetfulness.
 *
 * The rule when you do not know something: reach for `placeholder`, never for a
 * plausible guess. A visible "to be confirmed" costs the owner one correction.
 * A confident invention costs them a guest who booked on it.
 */

/** Confirmed against a real source. The URL is required, not decorative. */
export type Verified<T> = {
  readonly kind: 'verified';
  readonly value: T;
  /** Where this was checked. A URL, or a note naming the person who confirmed it. */
  readonly source: string;
};

/** A stand-in. Shows as provisional in the UI and fails the pre-launch check. */
export type Placeholder<T> = {
  readonly kind: 'placeholder';
  readonly value: T;
  /** What the owner needs to supply, phrased as an instruction to them. */
  readonly note: string;
};

export type Fact<T> = Verified<T> | Placeholder<T>;

export const verified = <T>(value: T, source: string): Verified<T> => ({
  kind: 'verified',
  value,
  source,
});

export const placeholder = <T>(value: T, note: string): Placeholder<T> => ({
  kind: 'placeholder',
  value,
  note,
});

export const isPlaceholder = <T>(fact: Fact<T>): fact is Placeholder<T> =>
  fact.kind === 'placeholder';

/**
 * Reads the value out, for the common case where a component just needs the
 * string. Provenance is deliberately not lost here: callers that should mark
 * provisional content take the whole `Fact` and check `isPlaceholder`.
 */
export const valueOf = <T>(fact: Fact<T>): T => fact.value;

/**
 * Walks any nested content object and collects every placeholder it holds.
 *
 * Used by `scripts/list-placeholders.mjs` for the pre-launch report, and by the
 * provisional badge in development. It is intentionally structural rather than a
 * hand-maintained registry, because a hand-maintained list of what is unverified
 * is exactly the thing that goes stale and reintroduces the original problem.
 */
export function collectPlaceholders(
  node: unknown,
  path: string[] = [],
): { path: string; value: unknown; note: string }[] {
  if (node === null || typeof node !== 'object') return [];

  const record = node as Record<string, unknown>;
  if (record.kind === 'placeholder' && typeof record.note === 'string') {
    return [{ path: path.join('.'), value: record.value, note: record.note }];
  }

  return Object.entries(record).flatMap(([key, child]) =>
    collectPlaceholders(child, [...path, key]),
  );
}
