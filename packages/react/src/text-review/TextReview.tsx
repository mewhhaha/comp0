import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useControllableState } from "@comp0/core";
import { type RootProps, rootElement } from "../internal/polymorphic.js";
import {
  createTextAnchor,
  paintRanges,
  revealRange,
  selectionAnchor,
  textareaSourceOffset,
  textRangeResolver,
} from "./text-review-range.js";
import {
  TextReviewContext,
  type TextReviewAnchor,
  type TextReviewAnnotation,
} from "./text-review-shared.js";

export type TextReviewProps = RootProps<{
  annotations: readonly TextReviewAnnotation[];
  activeId?: string | null | undefined;
  defaultActiveId?: string | null | undefined;
  onActiveChange?: ((id: string | null) => void) | undefined;
  /** Receives a serializable anchor. The host chooses how to store or annotate it. */
  onHighlight?: ((anchor: TextReviewAnchor) => void) | undefined;
  children?: ReactNode | undefined;
}>;

export function TextReview({
  activeId: activeProp,
  defaultActiveId = null,
  onActiveChange,
  onHighlight,
  annotations,
  children,
  as,
  ...props
}: TextReviewProps) {
  const [activeId, setActive] = useControllableState({
    value: activeProp,
    defaultValue: defaultActiveId,
    onChange: onActiveChange,
  });
  const [content, setContent] = useState<HTMLElement | null>(null);
  const [text, setText] = useState("");
  const [selection, setSelection] = useState<TextReviewAnchor | null>(null);
  const ranges = useRef(new Map<string, Range>());

  useLayoutEffect(() => {
    if (!content) return;
    const document = content.ownerDocument;
    let erase: (() => void) | undefined;

    function reconcile() {
      if (!content) return;
      erase?.();
      const text = content.textContent ?? "";
      setText(text);
      setSelection((current) => {
        if (current && text.slice(current.start, current.end) !== current.exact) return null;
        return current;
      });

      const resolve = textRangeResolver(content, text);
      const next = new Map<string, Range>();
      for (const { id, anchor } of annotations) {
        const range = resolve(anchor);
        if (range) next.set(id, range);
      }
      ranges.current = next;
      const normal: Range[] = [];
      const active: Range[] = [];
      for (const [id, range] of next) {
        (id === activeId ? active : normal).push(range);
      }
      const clearNormal = paintRanges(document, "comp0-text-review", normal, 0);
      const clearActive = paintRanges(document, "comp0-text-review-active", active, 1);
      erase = () => {
        clearNormal?.();
        clearActive?.();
      };
    }

    reconcile();
    const observer = new MutationObserver(reconcile);
    observer.observe(content, { subtree: true, childList: true, characterData: true });

    function onSelectionChange() {
      if (!content) return;
      const nativeSelection = document.getSelection();
      if (!nativeSelection) return;
      const anchor = selectionAnchor(content, nativeSelection);
      if (anchor !== undefined) setSelection(anchor);
    }
    document.addEventListener("selectionchange", onSelectionChange);
    return () => {
      observer.disconnect();
      document.removeEventListener("selectionchange", onSelectionChange);
      erase?.();
      ranges.current.clear();
    };
  }, [activeId, annotations, content]);

  const activate = (id: string, reveal: boolean) => {
    const range = ranges.current.get(id);
    if (reveal && range) revealRange(range);
    setActive(id);
  };

  const Root = rootElement(as);
  return (
    <TextReviewContext
      value={{
        activeId,
        text: content ? text : "",
        canHighlight: Boolean(content && selection && onHighlight),
        setContent,
        activate,
        selectOffsets(start, end) {
          setSelection(
            createTextAnchor(
              text,
              textareaSourceOffset(text, start),
              textareaSourceOffset(text, end),
            ),
          );
        },
        addHighlight() {
          if (!selection || !onHighlight) return;
          const currentText = content?.textContent ?? "";
          if (currentText.slice(selection.start, selection.end) !== selection.exact) return;
          onHighlight(selection);
          const nativeSelection = content?.ownerDocument.getSelection();
          if (content?.contains(nativeSelection?.anchorNode ?? null))
            nativeSelection?.removeAllRanges();
          setSelection(null);
        },
        activateAt(x, y) {
          if (content?.ownerDocument.getSelection()?.isCollapsed === false) return;
          const hit = (range: Range) =>
            Array.from(range.getClientRects()).some(
              (rect) => rect.top <= y && y <= rect.bottom && rect.left <= x && x <= rect.right,
            );
          const active = activeId === null ? undefined : ranges.current.get(activeId);
          if (active && hit(active)) return;
          for (const [id, range] of Array.from(ranges.current).reverse()) {
            if (hit(range)) {
              activate(id, false);
              return;
            }
          }
        },
      }}
    >
      <Root data-comp0="text-review" {...props}>
        {children}
      </Root>
    </TextReviewContext>
  );
}
