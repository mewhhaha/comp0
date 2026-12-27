import { useState } from "react";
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
export function ReviewCoverageNext({
  disabled: disabledProp,
  onClick,
  onFocus,
  onBlur,
  ...props
}: ReviewCoverageNextProps) {
  const { value, revisions, jump } = useReviewCoverageContext("ReviewCoverageNext");
  const [focused, setFocused] = useState(false);
  const next = Object.keys(revisions).find(
    (part) => partCoverage(value[part], revisions[part]!).state !== "seen",
  );
  const disabled = Boolean(disabledProp);
  const done = next === undefined;
  // The last part can count as seen while this button has focus, and a browser takes focus off a
  // button it disables. It stays focusable, and says it is unavailable, until the person leaves.
  const held = done && focused && !disabled;
  return (
    <Button
      {...props}
      data-comp0="review-coverage-next"
      disabled={disabled || (done && !held)}
      {...(held && { "aria-disabled": true, "data-disabled": "" })}
      onFocus={(event) => {
        // First, since the app's handler may send focus elsewhere.
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        // Leaving the window also blurs, but the document still calls the button active.
        const root = event.currentTarget.getRootNode() as Document | ShadowRoot;
        setFocused(root.activeElement === event.currentTarget);
      }}
      onClick={(event) => {
        if (held) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
        if (!event.defaultPrevented && next !== undefined) jump(next);
      }}
    />
  );
}
