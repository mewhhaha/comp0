import { type ComponentProps, type ReactNode } from "react";
import { dataAttr } from "@comp0/core";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { useShortcutRecorderContext } from "./shortcut-recorder-shared.js";

/* oxlint-disable jsx-a11y/prefer-tag-over-role -- Output represents a calculation result; this is advisory status. */

export type ShortcutRecorderState = {
  value: string;
  recording: boolean;
  /** What already uses the shortcut, or "" when it is free. */
  conflict: string;
};

function defaultStatus({ recording, conflict }: ShortcutRecorderState) {
  if (recording) return "Press the new shortcut. Escape cancels.";
  if (conflict !== "") return `Already used by ${conflict}.`;
  return null;
}

export type ShortcutRecorderStatusProps = Omit<ComponentProps<"span">, "children" | "id" | "role"> &
  AsProp & {
    /** Words for each state. Defaults to English for recording and for a conflict. */
    children?: ((state: ShortcutRecorderState) => ReactNode) | undefined;
  };

/**
 * Says that recording started and warns when the shortcut is in use. It is a polite live
 * region that also describes the trigger, so render it even while it is empty.
 */
export function ShortcutRecorderStatus({
  as,
  children = defaultStatus,
  ...props
}: ShortcutRecorderStatusProps) {
  const { value, recording, conflict, statusId } =
    useShortcutRecorderContext("ShortcutRecorderStatus");

  const Part = partElement(as, "span");
  return (
    <Part
      data-comp0="shortcut-recorder-status"
      {...props}
      id={statusId}
      role="status"
      data-recording={dataAttr(recording)}
      data-conflict={dataAttr(conflict !== "")}
    >
      {children({ value, recording, conflict })}
    </Part>
  );
}
