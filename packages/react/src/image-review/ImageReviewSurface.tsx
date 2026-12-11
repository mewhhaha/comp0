import { useRef, type ComponentProps } from "react";
import { isInteractiveTarget } from "../internal/interactive-target.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { VisuallyHidden } from "../visually-hidden/VisuallyHidden.js";
import { type ImageReviewPoint, clampPoint } from "./image-review-model.js";
import {
  arrowOffsets,
  movedPastThreshold,
  pointAt,
  useAnnotationDraft,
} from "./image-review-draft.js";
import { ImageReviewSurfaceContext, useImageReviewContext } from "./image-review-shared.js";

function positionText(point: ImageReviewPoint, hasAnchor: boolean) {
  const position = `Horizontal ${Math.round(point.x * 100)}%, vertical ${Math.round(point.y * 100)}%.`;
  return hasAnchor ? `First corner set. ${position}` : position;
}

export type ImageReviewSurfaceProps = ComponentProps<"div"> &
  AsProp & {
    /** Text announced while positioning an annotation with the keyboard. */
    getPositionText?: ((point: ImageReviewPoint, hasAnchor: boolean) => string) | undefined;
  };

/** The box shares its bounds with the image and receives creation input. */
export function ImageReviewSurface({
  as,
  children,
  style,
  tabIndex,
  getPositionText = positionText,
  onFocus,
  onBlur,
  onClickCapture,
  onKeyDown,
  onPointerDown,
  onPointerDownCapture,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  ...props
}: ImageReviewSurfaceProps) {
  const { mode, onCreate } = useImageReviewContext("ImageReviewSurface");
  const draft = useAnnotationDraft(mode, onCreate);
  const { activeTool, regionAnchor } = draft;
  const canCreate = activeTool !== undefined;
  // A tap sends its click after pointerup, to whatever is under the finger by then: the marker
  // the host has just rendered for that tap. That click must not select or close it.
  const placedByPointer = useRef(false);

  const Part = partElement(as, "div");
  return (
    <ImageReviewSurfaceContext value={{ preview: draft.preview }}>
      <Part
        data-comp0="image-review-surface"
        {...props}
        role={props.role ?? "group"}
        tabIndex={tabIndex ?? (canCreate ? 0 : undefined)}
        style={{ ...style, touchAction: canCreate ? "none" : style?.touchAction }}
        onFocus={(event) => {
          onFocus?.(event);
          if (event.target === event.currentTarget) draft.setFocused(true);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          if (event.target === event.currentTarget) draft.setFocused(false);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (!canCreate || event.defaultPrevented || event.target !== event.currentTarget) return;
          const offset = arrowOffsets.get(event.key);
          if (offset) {
            event.preventDefault();
            const step = event.shiftKey ? 0.1 : 0.01;
            draft.setCursor((point) =>
              clampPoint(point.x + offset.x * step, point.y + offset.y * step),
            );
          } else if (event.key === "Escape" && regionAnchor) {
            event.preventDefault();
            draft.cancelAnchor();
          } else if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (!event.repeat) draft.accept(draft.cursor);
          }
        }}
        onPointerDownCapture={(event) => {
          placedByPointer.current = false;
          onPointerDownCapture?.(event);
        }}
        onClickCapture={(event) => {
          if (placedByPointer.current && event.detail > 0) {
            placedByPointer.current = false;
            event.preventDefault();
            event.stopPropagation();
            return;
          }
          onClickCapture?.(event);
        }}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          if (
            !activeTool ||
            event.defaultPrevented ||
            event.button !== 0 ||
            draft.activePointer() ||
            isInteractiveTarget(event.target)
          )
            return;
          const point = pointAt(event);
          if (!point) return;
          event.preventDefault();
          event.currentTarget.focus();
          event.currentTarget.setPointerCapture(event.pointerId);
          draft.begin({
            pointerId: event.pointerId,
            mode: activeTool,
            point,
            clientX: event.clientX,
            clientY: event.clientY,
          });
        }}
        onPointerMove={(event) => {
          onPointerMove?.(event);
          const start = draft.activePointer();
          if (
            !start ||
            start.pointerId !== event.pointerId ||
            start.mode !== activeTool ||
            event.defaultPrevented
          )
            return;
          const point = pointAt(event);
          if (!point) return;
          draft.setCursor(point);
          if (activeTool === "region" && movedPastThreshold(start, event)) {
            draft.setDragOrigin(start.point);
          }
        }}
        onPointerUp={(event) => {
          onPointerUp?.(event);
          const start = draft.activePointer();
          if (!start || start.pointerId !== event.pointerId) return;
          draft.release(event.pointerId);
          if (start.mode !== activeTool || event.defaultPrevented) return;
          const point = pointAt(event);
          if (!point) return;
          draft.setCursor(point);
          placedByPointer.current = true;
          draft.accept(point, movedPastThreshold(start, event) ? start.point : regionAnchor);
        }}
        onPointerCancel={(event) => {
          onPointerCancel?.(event);
          draft.release(event.pointerId);
        }}
        onLostPointerCapture={(event) => {
          onLostPointerCapture?.(event);
          draft.release(event.pointerId);
        }}
      >
        {children}
      </Part>
      {canCreate && (
        <VisuallyHidden as="output">
          {draft.focused ? getPositionText(draft.cursor, regionAnchor !== undefined) : ""}
        </VisuallyHidden>
      )}
    </ImageReviewSurfaceContext>
  );
}
