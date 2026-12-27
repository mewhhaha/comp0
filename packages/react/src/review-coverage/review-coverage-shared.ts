import { dataAttr } from "@comp0/core";
import type { CSSProperties } from "react";
import { createRequiredContext } from "../internal/context.js";
import {
  partCoverage,
  type ReviewCoverageRange,
  type ReviewCoverageRevisions,
  type ReviewCoverageValue,
} from "./review-coverage-model.js";
import type { createScreenTracker } from "./screen-tracker.js";

type ReviewCoverageContextValue = {
  value: ReviewCoverageValue;
  revisions: ReviewCoverageRevisions;
  machineChecked: readonly string[];
  /** The latest answers, for observers and media events that outlive a render. */
  needs: (part: string) => string;
  see: (part: string, range: ReviewCoverageRange) => void;
  /** Shared by every section, and made once an element exists to observe. */
  tracker: () => ReturnType<typeof createScreenTracker>;
  register: (part: string, element: HTMLElement) => () => void;
  jump: (part: string) => void;
};

export const [ReviewCoverageContext, useReviewCoverageContext] =
  createRequiredContext<ReviewCoverageContextValue>("ReviewCoverage");

/** The attributes every view of a part shares. */
export function coverageAttributes(
  { value, revisions, machineChecked }: ReviewCoverageContextValue,
  part: string,
) {
  const { state, fraction } = partCoverage(value[part], revisions[part] ?? "");
  return {
    "data-value": part,
    "data-coverage": state,
    "data-machine-checked": dataAttr(machineChecked.includes(part)),
    style: { "--comp0-review-coverage": fraction } as CSSProperties,
  };
}
