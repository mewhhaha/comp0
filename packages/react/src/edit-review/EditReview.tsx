import { useRef, type ReactNode } from "react";
import { useCollection } from "@comp0/core";
import { useCollectionFocusRecovery } from "../internal/collection-focus-recovery.js";
import { type RootProps, rootElement } from "../internal/polymorphic.js";
import { useSelectionState } from "../internal/selection.js";
import { placeEdits, type EditReviewEdit } from "./edit-review-model.js";
import { EditReviewContext, type EditReviewView } from "./edit-review-shared.js";

const decisions = new Set(["edit-review-accept", "edit-review-reject"]);

export type EditReviewProps = RootProps<{
  /** The current text, before any of `edits` is applied. */
  text: string;
  /** Proposed changes. Build them with `diffEdits`, or from any source of anchors. */
  edits: readonly EditReviewEdit[];
  /** Shows the changes marked up (the default), or only the text before or after them. */
  view?: EditReviewView | undefined;
  /** Value of the edit being looked at. */
  value?: string | null | undefined;
  defaultValue?: string | null | undefined;
  onChange?: ((value: string | null) => void) | undefined;
  /** The person accepted an edit. Apply it, for example with `applyEdit`. */
  onAccept?: ((value: string) => void) | undefined;
  /** The person rejected an edit. Remove it from `edits`. */
  onReject?: ((value: string) => void) | undefined;
  children?: ReactNode | undefined;
}>;

/**
 * Proposed changes to a text, accepted or rejected one at a time, whoever proposed
 * them. The host owns the text. After a decision removes an edit, focus moves to the
 * same button on the next one, so a review can go on without leaving the keyboard.
 */
export function EditReview({
  as,
  text,
  edits,
  view = "markup",
  value,
  defaultValue = null,
  onChange,
  onAccept,
  onReject,
  ...props
}: EditReviewProps) {
  const passage = useRef<HTMLElement | null>(null);
  const lastControl = useRef<string | undefined>(undefined);
  const collection = useCollection();
  const { change, selection } = useSelectionState<string | null>({ value, defaultValue, onChange });

  const recovery = useCollectionFocusRecovery(
    collection,
    (key) => {
      const item = collection.get(key)?.element;
      const control = item?.querySelector<HTMLElement>(
        `[data-comp0="${lastControl.current}"]:not(:disabled)`,
      );
      (control ?? item)?.focus();
    },
    () => passage.current?.focus(),
  );

  const { spans } = placeEdits(text, edits);
  const context = {
    text,
    view,
    spans,
    edits: new Map(edits.map((edit) => [edit.value, edit])),
    available: new Set(spans.map((span) => span.edit.value)),
    selection,
    select(next: string) {
      if (!selection.has(next)) change(next);
    },
    accept: (next: string) => onAccept?.(next),
    reject: (next: string) => onReject?.(next),
    collection,
    recovery,
    noteFocus(target: EventTarget) {
      const part = target instanceof HTMLElement ? target.dataset.comp0 : undefined;
      lastControl.current = part && decisions.has(part) ? part : undefined;
    },
    setPassage(element: HTMLElement | null) {
      passage.current = element;
    },
  };

  const Root = rootElement(as);
  return (
    <EditReviewContext value={context}>
      <Root {...props} />
    </EditReviewContext>
  );
}
