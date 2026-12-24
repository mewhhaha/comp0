import { useId, useRef, type ComponentProps, type FocusEvent } from "react";
import { composeRefs, dataAttr, useComposedRefs } from "@comp0/core";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { useRenderedId } from "../internal/rendered-id.js";
import { ProgressBar, type ProgressBarProps } from "../progress-bar/ProgressBar.js";
import {
  UploadListItemContext,
  useUploadListContext,
  useUploadListItemContext,
  type UploadStatus,
} from "./upload-list-shared.js";

/* oxlint-disable jsx-a11y/prefer-tag-over-role -- Output represents a calculation result; this is advisory status. */

export type UploadListItemProps = Omit<ComponentProps<"li">, "value"> &
  AsProp & {
    /** Identifies the file; the list's callbacks receive it. */
    value: string;
    /** Where the upload stands. It decides which buttons render. */
    status: UploadStatus;
    /** The share that has been sent, from 0 to 1. Leave it out while it is unknown. */
    progress?: number | undefined;
  };

/** One file. */
export function UploadListItem({
  as,
  value,
  status,
  progress,
  onFocus,
  onBlur,
  ref,
  ...props
}: UploadListItemProps) {
  const { collection, recovery } = useUploadListContext("UploadListItem");
  const nameId = useId();
  const itemRef = useRef<HTMLLIElement>(null);
  const composedRef = useComposedRefs<HTMLLIElement>(ref, itemRef, (element) => {
    if (!element) return;
    collection.register({ key: value, textValue: "", element });
    return () => {
      collection.unregister(value, element);
    };
  });

  const Part = partElement(as, "li");
  return (
    <UploadListItemContext value={{ value, status, progress, nameId, itemRef }}>
      <Part
        data-comp0="upload-list-item"
        {...props}
        ref={composedRef}
        data-status={status}
        data-busy={dataAttr(status === "uploading")}
        data-value={value}
        onFocus={(event: FocusEvent<HTMLLIElement>) => {
          onFocus?.(event);
          recovery.onFocus(event);
        }}
        onBlur={(event: FocusEvent<HTMLLIElement>) => {
          onBlur?.(event);
          recovery.onBlur(event);
        }}
      />
    </UploadListItemContext>
  );
}

export type UploadListNameProps = Omit<ComponentProps<"span">, "id"> & AsProp;

/** The file's name. The progress bar and the buttons take it into their own names. */
export function UploadListName({ as, ...props }: UploadListNameProps) {
  const { nameId } = useUploadListItemContext("UploadListName");
  const Part = partElement(as, "span");
  return <Part data-comp0="upload-list-name" {...props} id={nameId} />;
}

export type UploadListStateProps = Omit<ComponentProps<"span">, "role"> & AsProp;

/**
 * The file's state in words, such as "Uploading" or why it failed. It is a polite live region,
 * so keep a running percentage out of it.
 */
export function UploadListState({ as, ...props }: UploadListStateProps) {
  const { status } = useUploadListItemContext("UploadListState");
  const Part = partElement(as, "span");
  return <Part data-comp0="upload-list-state" {...props} role="status" data-status={status} />;
}

export type UploadListProgressProps = Omit<ProgressBarProps, "value" | "max">;

/** The file's progress bar. It renders only while the file is uploading. */
export function UploadListProgress(props: UploadListProgressProps) {
  const { status } = useUploadListItemContext("UploadListProgress");
  if (status !== "uploading") return null;
  return <Progress {...props} />;
}

function Progress({ ref, ...props }: UploadListProgressProps) {
  const { progress, nameId } = useUploadListItemContext("UploadListProgress");
  const barRef = useRef<HTMLDivElement>(null);
  const labelledBy = useRenderedId(barRef, nameId, props.children);
  return (
    <ProgressBar
      data-comp0="upload-list-progress"
      {...props}
      ref={composeRefs(ref, barRef)}
      aria-labelledby={props["aria-labelledby"] ?? labelledBy}
      value={progress}
    />
  );
}
