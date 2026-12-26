import { createRequiredContext } from "../internal/context.js";
import type { ReviewQueueDecisions, ReviewQueueVerdict } from "./review-queue-model.js";

/** The parts a key press may decide or move from. Anything else in an item keeps its own keys. */
export const verdictParts = new Set(["review-queue-approve", "review-queue-reject"]);

type ReviewQueueContextValue = {
  /** The item being looked at, or "" when every item is decided. */
  current: string;
  decisions: ReviewQueueDecisions;
  select: (value: string) => void;
  /** `control` is the part that keeps focus on the next item. */
  decide: (values: readonly string[], verdict: ReviewQueueVerdict, control?: string) => void;
  undo: () => void;
  canUndo: boolean;
  registerItem: (value: string, element: HTMLElement) => () => void;
  registerGroup: (element: HTMLElement, values: readonly string[]) => () => void;
};

export const [ReviewQueueContext, useReviewQueueContext] =
  createRequiredContext<ReviewQueueContextValue>("ReviewQueue");

type ReviewQueueScopeValue = {
  kind: "item" | "group";
  values: readonly string[];
  titleId: string;
  /** Whether the title names the scope, so it can describe the buttons too. */
  titled: boolean;
};

export const [ReviewQueueScopeContext, useReviewQueueScope] =
  createRequiredContext<ReviewQueueScopeValue>("ReviewQueueItem or ReviewQueueGroup");
