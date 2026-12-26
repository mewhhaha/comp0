export type ReviewQueueVerdict = "approved" | "rejected";

/** The verdict on each decided item. An item without one is still waiting. */
export type ReviewQueueDecisions<T extends string = string> = {
  readonly [K in T]?: ReviewQueueVerdict | undefined;
};

/** One press of a button, which one undo takes back however many items it decided. */
export type ReviewQueueStep = {
  verdict: ReviewQueueVerdict;
  values: readonly string[];
  before: ReviewQueueDecisions;
};

export function takeStep(
  decisions: ReviewQueueDecisions,
  values: readonly string[],
  verdict: ReviewQueueVerdict,
): { decisions: ReviewQueueDecisions; step: ReviewQueueStep } {
  const next: Record<string, ReviewQueueVerdict | undefined> = { ...decisions };
  for (const value of values) next[value] = verdict;
  return { decisions: next, step: { verdict, values, before: decisions } };
}

/** The items of a step that still carry the verdict it gave them. The host may have changed the rest. */
function standing(decisions: ReviewQueueDecisions, { values, verdict }: ReviewQueueStep) {
  return values.filter((value) => decisions[value] === verdict);
}

/** The steps that can still be undone, once those the host has overruled are gone from the end. */
export function undoable(decisions: ReviewQueueDecisions, steps: readonly ReviewQueueStep[]) {
  let length = steps.length;
  while (length > 0 && standing(decisions, steps[length - 1]!).length === 0) length -= 1;
  return steps.slice(0, length);
}

export function undoStep(decisions: ReviewQueueDecisions, step: ReviewQueueStep) {
  const values = standing(decisions, step);
  const next: Record<string, ReviewQueueVerdict | undefined> = { ...decisions };
  for (const value of values) {
    const before = step.before[value];
    if (before) next[value] = before;
    else delete next[value];
  }
  return { decisions: next as ReviewQueueDecisions, values };
}

/** The next waiting item after `index`, going back to the ones that were skipped at the end. */
export function nextWaiting(
  values: readonly string[],
  decisions: ReviewQueueDecisions,
  index: number,
): string {
  const waiting = (value: string) => !decisions[value];
  return values.slice(index + 1).find(waiting) ?? values.find(waiting) ?? "";
}
