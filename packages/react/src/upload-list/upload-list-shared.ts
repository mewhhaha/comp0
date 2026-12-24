import type { RefObject } from "react";
import type { Collection } from "@comp0/core";
import { type useCollectionFocusRecovery } from "../internal/collection-focus-recovery.js";
import { createRequiredContext } from "../internal/context.js";

export type UploadStatus = "queued" | "uploading" | "complete" | "error";

type UploadListContextValue = {
  collection: Collection;
  recovery: ReturnType<typeof useCollectionFocusRecovery>;
  cancel: (value: string) => void;
  retry: (value: string) => void;
  remove: (value: string) => void;
};

export const [UploadListContext, useUploadListContext] =
  createRequiredContext<UploadListContextValue>("UploadList");

type UploadListItemContextValue = {
  value: string;
  status: UploadStatus;
  progress: number | undefined;
  nameId: string;
  itemRef: RefObject<HTMLLIElement | null>;
};

export const [UploadListItemContext, useUploadListItemContext] =
  createRequiredContext<UploadListItemContextValue>("UploadListItem");

/** The first button of a file, which is where focus goes when the one that held it leaves. */
export function focusUploadAction(item: HTMLElement | null | undefined) {
  const action = item?.querySelector<HTMLElement>(
    "[data-comp0=upload-list-cancel], [data-comp0=upload-list-retry], [data-comp0=upload-list-remove]",
  );
  action?.focus();
  return action != null;
}
