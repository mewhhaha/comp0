import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import {
  type ImageReviewAnnotation,
  type ImageReviewPoint,
  clampPoint,
  regionBetween,
} from "./image-review-model.js";

export type PointerStart = {
  pointerId: number;
  mode: ImageReviewAnnotation["kind"];
  point: ImageReviewPoint;
  clientX: number;
  clientY: number;
};

const center: ImageReviewPoint = { x: 0.5, y: 0.5 };
const dragThreshold = 4;
export const arrowOffsets = new Map<string, ImageReviewPoint>([
  ["ArrowLeft", { x: -1, y: 0 }],
  ["ArrowRight", { x: 1, y: 0 }],
  ["ArrowUp", { x: 0, y: -1 }],
  ["ArrowDown", { x: 0, y: 1 }],
]);

export function pointAt(event: PointerEvent<HTMLElement>) {
  const bounds = event.currentTarget.getBoundingClientRect();
  if (bounds.width === 0 || bounds.height === 0) return undefined;
  return clampPoint(
    (event.clientX - bounds.left) / bounds.width,
    (event.clientY - bounds.top) / bounds.height,
  );
}

export function movedPastThreshold(start: PointerStart, event: PointerEvent<HTMLElement>) {
  return Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) >= dragThreshold;
}

/**
 * The in-progress annotation: keyboard or pointer cursor, the first corner of a
 * region, and an active drag. Everything resets when the tool changes.
 */
export function useAnnotationDraft(
  tool: ImageReviewAnnotation["kind"] | undefined,
  onCreate: ((annotation: ImageReviewAnnotation) => void) | undefined,
) {
  const activeTool = onCreate ? tool : undefined;
  const [cursor, setCursor] = useState(center);
  const [anchor, setAnchor] = useState<ImageReviewPoint>();
  const [dragOrigin, setDragOrigin] = useState<ImageReviewPoint>();
  const [focused, setFocused] = useState(false);
  const pointer = useRef<PointerStart | undefined>(undefined);
  const [previousTool, setPreviousTool] = useState(activeTool);
  if (previousTool !== activeTool) {
    setPreviousTool(activeTool);
    setAnchor(undefined);
    setDragOrigin(undefined);
  }
  useLayoutEffect(() => {
    pointer.current = undefined;
  }, [activeTool]);

  const regionAnchor = tool === "region" ? anchor : undefined;
  const previewOrigin = tool === "region" ? (dragOrigin ?? regionAnchor) : undefined;
  let preview: ImageReviewAnnotation | undefined;
  if (activeTool && (focused || dragOrigin || regionAnchor)) {
    preview = previewOrigin ? regionBetween(previewOrigin, cursor) : { kind: "point", ...cursor };
  }

  function accept(point: ImageReviewPoint, first = regionAnchor) {
    if (tool === "point") {
      onCreate?.({ kind: "point", ...point });
      return;
    }
    if (!first) {
      setAnchor(point);
      return;
    }
    const region = regionBetween(first, point);
    if (region.width === 0 || region.height === 0) return;
    setAnchor(undefined);
    onCreate?.(region);
  }

  function release(pointerId: number) {
    if (pointer.current?.pointerId !== pointerId) return;
    pointer.current = undefined;
    setDragOrigin(undefined);
  }

  return {
    activeTool,
    cursor,
    setCursor,
    regionAnchor,
    dragOrigin,
    setDragOrigin,
    focused,
    setFocused,
    activePointer: () => pointer.current,
    begin(start: PointerStart) {
      pointer.current = start;
      setCursor(start.point);
    },
    preview,
    accept,
    release,
    cancelAnchor: () => setAnchor(undefined),
  };
}
