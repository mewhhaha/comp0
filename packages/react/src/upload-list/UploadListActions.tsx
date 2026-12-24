import { useId, useRef } from "react";
import { composeRefs } from "@comp0/core";
import { Button, type ButtonProps } from "../button/Button.js";
import { useFocusHandoff } from "../internal/focus-handoff.js";
import { useRenderedId } from "../internal/rendered-id.js";
import {
  focusUploadAction,
  useUploadListContext,
  useUploadListItemContext,
} from "./upload-list-shared.js";

type ActionProps = Omit<ButtonProps, "command" | "commandfor" | "pending">;

function UploadAction({
  action,
  id: idProp,
  onClick,
  onFocus,
  onBlur,
  ref,
  ...props
}: ActionProps & { action: "cancel" | "retry" | "remove" }) {
  const list = useUploadListContext("UploadListItem");
  const { value, nameId, itemRef } = useUploadListItemContext("UploadListItem");
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const renderedName = useRenderedId(buttonRef, nameId, props.children);
  // Retry gives way to Cancel, and Cancel to Remove, while the button has focus.
  const handoff = useFocusHandoff(() => {
    if (itemRef.current?.isConnected) focusUploadAction(itemRef.current);
  });
  // "Remove" alone says nothing in a list of buttons, so the file's name follows it.
  const labelledBy = renderedName ? `${id} ${renderedName}` : undefined;

  return (
    <Button
      aria-labelledby={labelledBy}
      {...props}
      id={id}
      ref={composeRefs(ref, buttonRef)}
      data-comp0={`upload-list-${action}`}
      onFocus={(event) => {
        onFocus?.(event);
        handoff.onFocus(event);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        handoff.onBlur(event);
      }}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) list[action](value);
      }}
    />
  );
}

export type UploadListCancelProps = Omit<ButtonProps, "command" | "commandfor" | "pending">;

/** Stops the file. It renders only while the file is queued or uploading. */
export function UploadListCancel(props: UploadListCancelProps) {
  const { status } = useUploadListItemContext("UploadListCancel");
  if (status !== "queued" && status !== "uploading") return null;
  return <UploadAction {...props} action="cancel" />;
}

export type UploadListRetryProps = Omit<ButtonProps, "command" | "commandfor" | "pending">;

/** Sends the file again. It renders only after the upload failed. */
export function UploadListRetry(props: UploadListRetryProps) {
  const { status } = useUploadListItemContext("UploadListRetry");
  if (status !== "error") return null;
  return <UploadAction {...props} action="retry" />;
}

export type UploadListRemoveProps = Omit<ButtonProps, "command" | "commandfor" | "pending">;

/** Takes the file off the list. It renders once the upload finished or failed. */
export function UploadListRemove(props: UploadListRemoveProps) {
  const { status } = useUploadListItemContext("UploadListRemove");
  if (status !== "complete" && status !== "error") return null;
  return <UploadAction {...props} action="remove" />;
}
