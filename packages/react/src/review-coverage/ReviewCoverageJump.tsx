import { Button, type ButtonProps } from "../button/Button.js";
import { partCoverage } from "./review-coverage-model.js";
import { coverageAttributes, useReviewCoverageContext } from "./review-coverage-shared.js";

export type ReviewCoverageJumpProps = Omit<
  ButtonProps,
  "command" | "commandfor" | "pending" | "value"
> & {
  /** The part to go to, one of the keys of `revisions`. */
  value: string;
};

/**
 * Goes to a part, at the first place in it that was not seen, and shows how much of it was.
 * Say its state in words inside, not only with a bar or a color.
 */
export function ReviewCoverageJump({ value, style, onClick, ...props }: ReviewCoverageJumpProps) {
  const coverage = useReviewCoverageContext("ReviewCoverageJump");
  const { style: coverageStyle, ...attributes } = coverageAttributes(coverage, value);
  return (
    <Button
      {...props}
      data-comp0="review-coverage-jump"
      style={{ ...style, ...coverageStyle }}
      {...attributes}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) coverage.jump(value);
      }}
    />
  );
}

export type ReviewCoverageNextProps = Omit<ButtonProps, "command" | "commandfor" | "pending">;

/** Goes to the first part that was not fully seen. It is disabled once everything was. */
export function ReviewCoverageNext({ disabled, onClick, ...props }: ReviewCoverageNextProps) {
  const { value, revisions, jump } = useReviewCoverageContext("ReviewCoverageNext");
  const next = Object.keys(revisions).find(
    (part) => partCoverage(value[part], revisions[part]!).state !== "seen",
  );
  return (
    <Button
      {...props}
      data-comp0="review-coverage-next"
      disabled={Boolean(disabled) || next === undefined}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && next !== undefined) jump(next);
      }}
    />
  );
}
