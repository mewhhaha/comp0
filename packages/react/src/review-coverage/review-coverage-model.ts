/** A stretch of a part from 0 to 1: of its height for a section, of its duration for media. */
export type ReviewCoverageRange = readonly [from: number, to: number];

export type ReviewCoverageRecord = {
  /** The revision that was looked at. What was seen of another one no longer counts. */
  revision: string;
  /** What was seen of it, in order and without overlaps. */
  seen: readonly ReviewCoverageRange[];
};

/** What a person has seen of each part. It is plain data, so it can be saved as JSON. */
export type ReviewCoverageValue<T extends string = string> = {
  readonly [K in T]?: ReviewCoverageRecord | undefined;
};

/** Every part that needs review, with the revision it is at now. */
export type ReviewCoverageRevisions<T extends string = string> = { readonly [K in T]: string };

/**
 * - `unseen`: never looked at.
 * - `changed`: looked at before, but not since it changed.
 * - `partial`: some of the current revision was looked at.
 * - `seen`: all of the current revision was looked at.
 */
export type ReviewCoverageState = "unseen" | "changed" | "partial" | "seen";

/** Gaps this small are rounding: a border, or the last frame of a video. */
const tolerance = 0.02;

const round = (value: number) => Math.round(value * 1000) / 1000;

/** Joins ranges that touch, drops empty ones and keeps everything between 0 and 1. */
export function mergeRanges(ranges: readonly ReviewCoverageRange[]): ReviewCoverageRange[] {
  const sorted = ranges
    .map(([from, to]) => [round(Math.max(0, from)), round(Math.min(1, to))] as const)
    .filter(([from, to]) => to > from)
    .sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const [from, to] of sorted) {
    const last = merged.at(-1);
    if (last && from <= last[1]) last[1] = Math.max(last[1], to);
    else merged.push([from, to]);
  }
  return merged;
}

export function partCoverage(
  record: ReviewCoverageRecord | undefined,
  revision: string,
): { state: ReviewCoverageState; fraction: number } {
  if (!record || record.seen.length === 0) return { state: "unseen", fraction: 0 };
  if (record.revision !== revision) return { state: "changed", fraction: 0 };
  const seen = mergeRanges(record.seen).reduce((sum, [from, to]) => sum + to - from, 0);
  if (seen >= 1 - tolerance) return { state: "seen", fraction: 1 };
  return { state: seen > 0 ? "partial" : "unseen", fraction: seen };
}

/** The first place that was not seen yet, from 0 up to 1. It is 0 again once everything was. */
export function firstGap(record: ReviewCoverageRecord | undefined, revision: string) {
  if (!record || record.revision !== revision) return 0;
  const [first] = mergeRanges(record.seen);
  if (!first || first[0] > tolerance || first[1] >= 1 - tolerance) return 0;
  return first[1];
}

/** Adds what was just seen. Returns the same value when it was all seen already. */
export function addSeen(
  value: ReviewCoverageValue,
  part: string,
  revision: string,
  range: ReviewCoverageRange,
): ReviewCoverageValue {
  const record = value[part];
  const before = record?.revision === revision ? record.seen : [];
  const seen = mergeRanges([...before, range]);
  const same =
    seen.length === before.length &&
    seen.every(([from, to], index) => from === before[index]![0] && to === before[index]![1]);
  if (same) return value;
  return { ...value, [part]: { revision, seen } };
}

/**
 * How much of the current revisions a person has seen: `fraction` from 0 to 1 over all parts,
 * and the state of each. Use it to show progress or to hold back an Approve button.
 */
export function reviewCoverage<T extends string>(
  value: ReviewCoverageValue<T>,
  revisions: ReviewCoverageRevisions<T>,
): { fraction: number; parts: Record<T, { state: ReviewCoverageState; fraction: number }> } {
  const parts = {} as Record<T, { state: ReviewCoverageState; fraction: number }>;
  const names = Object.keys(revisions) as T[];
  let sum = 0;
  for (const name of names) {
    parts[name] = partCoverage(value[name], revisions[name]);
    sum += parts[name].fraction;
  }
  return { fraction: names.length === 0 ? 1 : sum / names.length, parts };
}
