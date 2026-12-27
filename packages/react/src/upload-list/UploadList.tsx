import { useRef, type ComponentProps } from "react";
import { composeRefs, useCollection } from "@comp0/core";
import { useCollectionFocusRecovery } from "../internal/collection-focus-recovery.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { focusUploadAction, UploadListContext } from "./upload-list-shared.js";

export type UploadListProps = ComponentProps<"ul"> &
  AsProp & {
    /** The user cancelled a file that is queued or uploading. Abort it and take it off your list. */
    onCancel?: ((value: string) => void) | undefined;
    /** The user asked to send a failed file again. */
    onRetry?: ((value: string) => void) | undefined;
    /** The user removed a file that finished or failed. Take it off your list. */
    onRemove?: ((value: string) => void) | undefined;
  };

/**
 * Files on their way to a server. You own the uploads and the list; the parts show each
 * file's state and ask for changes. When a file leaves, focus moves to the next one's first
 * button, or to the list once it is empty, so keep the list mounted. Name it with `aria-label`.
 */
export function UploadList({ as, onCancel, onRetry, onRemove, ref, ...props }: UploadListProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const collection = useCollection();
  const recovery = useCollectionFocusRecovery(
    collection,
    (key) => {
      if (!focusUploadAction(collection.get(key)?.element)) listRef.current?.focus();
    },
    () => listRef.current?.focus(),
  );

  const Part = partElement(as, "ul");
  return (
    <UploadListContext
      value={{
        collection,
        recovery,
        cancel: (value) => onCancel?.(value),
        retry: (value) => onRetry?.(value),
        remove: (value) => onRemove?.(value),
      }}
    >
      <Part data-comp0="upload-list" tabIndex={-1} {...props} ref={composeRefs(ref, listRef)} />
    </UploadListContext>
  );
}
