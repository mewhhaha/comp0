import { useLayoutEffect, useRef, useState, type ComponentProps, type PointerEvent } from "react";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { VisuallyHidden } from "../visually-hidden/VisuallyHidden.js";
import {
  type ImageReviewAnnotation,
  type ImageReviewPoint,
  clampPoint,
  regionBetween,
} from "./image-review-model.js";
import { ImageReviewSurfaceContext, useImageReviewContext } from "./image-review-shared.js";

type PointerStart = {
  pointerId: number;
  mode: ImageReviewAnnotation["kind"];
  point: ImageReviewPoint;
  clientX: number;
  clientY: number;
};

const center: ImageReviewPoint = { x: 0.5, y: 0.5 };
const arrowOffsets = new Map<string, ImageReviewPoint>([
  ["ArrowLeft", { x: -1, y: 0 }],
  ["ArrowRight", { x: 1, y: 0 }],
  ["ArrowUp", { x: 0, y: -1 }],
  ["ArrowDown", { x: 0, y: 1 }],
]);

function pointAt(event: PointerEvent<HTMLDivElement>) {
  const bounds = event.currentTarget.getBoundingClientRect();
  if (bounds.width === 0 || bounds.height === 0) return undefined;
  return clampPoint(
    (event.clientX - bounds.left) / bounds.width,
    (event.clientY - bounds.top) / bounds.height,
  );
}

function isInteractive(target: EventTarget) {
  return (
    target instanceof Element &&
    target.closest("a[href], button, input, select, textarea, [role=button], [contenteditable]")
  );
}

function positionText(point: ImageReviewPoint, hasAnchor: boolean) {
  const position = `Horizontal ${Math.round(point.x * 100)}%, vertical ${Math.round(point.y * 100)}%.`;
  return hasAnchor ? `First corner set. ${position}` : position;
}

export type ImageReviewSurfaceProps = ComponentProps<"div"> &
  AsProp & {
    /** Text announced while positioning an annotation with the keyboard. */
    getPositionText?: ((point: ImageReviewPoint, hasAnchor: boolean) => string) | undefined;
  };

/** The positioned box shares its bounds with the image and receives creation input. */
export function ImageReviewSurface({
  as,
  children,
  style,
  tabIndex,
  getPositionText = positionText,
  onFocus,
  onBlur,
  onKeyDown,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  ...props
}: ImageReviewSurfaceProps) {
  const { mode, onCreate } = useImageReviewContext("ImageReviewSurface");
  const [cursor, setCursor] = useState(center);
  const [anchor, setAnchor] = useState<ImageReviewPoint>();
  const [dragOrigin, setDragOrigin] = useState<ImageReviewPoint>();
  const pointer = useRef<PointerStart | undefined>(undefined);
  const [isFocused, setFocused] = useState(false);
  const activeTool = onCreate ? mode : undefined;
  const [previousTool, setPreviousTool] = useState(activeTool);
  if (previousTool !== activeTool) {
    setPreviousTool(activeTool);
    setAnchor(undefined);
    setDragOrigin(undefined);
  }
  useLayoutEffect(() => {
    pointer.current = undefined;
  }, [activeTool]);
  const canCreate = activeTool !== undefined;
  const regionAnchor = mode === "region" ? anchor : undefined;
  const previewOrigin = mode === "region" ? (dragOrigin ?? regionAnchor) : undefined;
  let preview: ImageReviewAnnotation | undefined;
  if (canCreate && (isFocused || dragOrigin || regionAnchor)) {
    preview = previewOrigin ? regionBetween(previewOrigin, cursor) : { kind: "point", ...cursor };
  }

  const acceptPoint = (point: ImageReviewPoint, first = regionAnchor) => {
    if (mode === "point") {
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
  };

  const clearPointer = (pointerId: number) => {
    if (pointer.current?.pointerId !== pointerId) return;
    pointer.current = undefined;
    setDragOrigin(undefined);
  };

  const Part = partElement(as, "div");
  return (
    <ImageReviewSurfaceContext value={{ preview }}>
      <Part
        data-comp0="image-review-surface"
        {...props}
        role={props.role ?? "group"}
        tabIndex={tabIndex ?? (canCreate ? 0 : undefined)}
        style={{
          ...style,
          position: "relative",
          touchAction: canCreate ? "none" : style?.touchAction,
        }}
        onFocus={(event) => {
          onFocus?.(event);
          if (event.target === event.currentTarget) setFocused(true);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          if (event.target === event.currentTarget) setFocused(false);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (!canCreate || event.defaultPrevented || event.target !== event.currentTarget) return;
          const offset = arrowOffsets.get(event.key);
          if (offset) {
            event.preventDefault();
            const step = event.shiftKey ? 0.1 : 0.01;
            setCursor((point) => clampPoint(point.x + offset.x * step, point.y + offset.y * step));
          } else if (event.key === "Escape" && regionAnchor) {
            event.preventDefault();
            setAnchor(undefined);
          } else if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (!event.repeat) acceptPoint(cursor);
          }
        }}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          if (
            !canCreate ||
            !mode ||
            event.defaultPrevented ||
            event.button !== 0 ||
            pointer.current ||
            isInteractive(event.target)
          )
            return;
          const point = pointAt(event);
          if (!point) return;
          event.preventDefault();
          event.currentTarget.focus();
          event.currentTarget.setPointerCapture(event.pointerId);
          pointer.current = {
            pointerId: event.pointerId,
            mode,
            point,
            clientX: event.clientX,
            clientY: event.clientY,
          };
          setCursor(point);
        }}
        onPointerMove={(event) => {
          onPointerMove?.(event);
          const start = pointer.current;
          if (
            !start ||
            start.pointerId !== event.pointerId ||
            start.mode !== mode ||
            event.defaultPrevented
          )
            return;
          const point = pointAt(event);
          if (!point) return;
          setCursor(point);
          if (
            mode === "region" &&
            Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) >= 4
          ) {
            setDragOrigin(start.point);
          }
        }}
        onPointerUp={(event) => {
          onPointerUp?.(event);
          const start = pointer.current;
          if (!start || start.pointerId !== event.pointerId) return;
          clearPointer(event.pointerId);
          if (!canCreate || start.mode !== mode || event.defaultPrevented) return;
          const point = pointAt(event);
          if (!point) return;
          setCursor(point);
          const dragged =
            Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) >= 4;
          acceptPoint(point, dragged ? start.point : regionAnchor);
        }}
        onPointerCancel={(event) => {
          onPointerCancel?.(event);
          clearPointer(event.pointerId);
        }}
        onLostPointerCapture={(event) => {
          onLostPointerCapture?.(event);
          clearPointer(event.pointerId);
        }}
      >
        {children}
      </Part>
      {canCreate && (
        <VisuallyHidden as="output">
          {isFocused ? getPositionText(cursor, regionAnchor !== undefined) : ""}
        </VisuallyHidden>
      )}
    </ImageReviewSurfaceContext>
  );
}
