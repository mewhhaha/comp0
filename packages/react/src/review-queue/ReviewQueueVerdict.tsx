import { Button, type ButtonProps } from "../button/Button.js";
import type { ReviewQueueVerdict } from "./review-queue-model.js";
import { useReviewQueueContext, useReviewQueueScope } from "./review-queue-shared.js";

type VerdictButtonProps = Omit<ButtonProps, "command" | "commandfor" | "pending">;

function VerdictButton({
  verdict,
  part,
  disabled,
  onClick,
  ...props
}: VerdictButtonProps & { verdict: ReviewQueueVerdict; part: string }) {
  const { decisions, decide } = useReviewQueueContext("ReviewQueueApprove");
  const { kind, values, titleId, titled } = useReviewQueueScope("ReviewQueueApprove");
  let targets = values;
  // Earlier decisions on single items outrank a decision on their group.
  if (kind === "group") targets = values.filter((value) => !decisions[value]);
  return (
    <Button
      aria-describedby={titled ? titleId : undefined}
      {...props}
      data-comp0={part}
      disabled={Boolean(disabled) || targets.length === 0}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        decide(targets, verdict, kind === "item" ? part : undefined);
      }}
    />
  );
}

export type ReviewQueueApproveProps = Omit<ButtonProps, "command" | "commandfor" | "pending">;

/** Approves the item it is in or, directly inside a group, every item still waiting there. */
export function ReviewQueueApprove(props: ReviewQueueApproveProps) {
  return <VerdictButton {...props} verdict="approved" part="review-queue-approve" />;
}

export type ReviewQueueRejectProps = Omit<ButtonProps, "command" | "commandfor" | "pending">;

/** Rejects the item it is in or, directly inside a group, every item still waiting there. */
export function ReviewQueueReject(props: ReviewQueueRejectProps) {
  return <VerdictButton {...props} verdict="rejected" part="review-queue-reject" />;
}

export type ReviewQueueUndoProps = Omit<ButtonProps, "command" | "commandfor" | "pending">;

/** Takes back the last decision, a whole group at once, and returns to what it was about. */
export function ReviewQueueUndo({ disabled, onClick, ...props }: ReviewQueueUndoProps) {
  const { undo, canUndo } = useReviewQueueContext("ReviewQueueUndo");
  return (
    <Button
      {...props}
      data-comp0="review-queue-undo"
      disabled={Boolean(disabled) || !canUndo}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) undo();
      }}
    />
  );
}
