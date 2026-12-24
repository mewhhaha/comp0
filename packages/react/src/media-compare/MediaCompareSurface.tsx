import { useRef, type ComponentProps, type CSSProperties } from "react";
import { dataAttr } from "@comp0/core";
import { isInteractiveTarget } from "../internal/interactive-target.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { clampPosition, hasPosition } from "./media-compare-model.js";
import { useMediaCompareContext } from "./media-compare-shared.js";

type Drag = { pointerId: number; startX: number; offset: number; moved: boolean };

/** A press that moves less than this is a tap. */
const dragThreshold = 3;

export type MediaCompareSurfaceProps = ComponentProps<"div"> & AsProp;

/**
 * The box both versions share. In the wipe and onion-skin modes, dragging left or right anywhere
 * on it, or clicking a spot, moves the position. A child that handles its own drags (a canvas
 * that orbits) keeps them by calling `preventDefault` on `pointerdown`.
 */
export function MediaCompareSurface({
  as,
  style,
  onDragStart,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  ...props
}: MediaCompareSurfaceProps) {
  const { mode, position, dragging, setPosition, setDragging } =
    useMediaCompareContext("MediaCompareSurface");
  const drag = useRef<Drag | null>(null);
  const draggable = hasPosition(mode);

  function moveTo(element: HTMLElement, clientX: number) {
    const box = element.getBoundingClientRect();
    if (box.width > 0) setPosition(clampPosition(((clientX - box.left) / box.width) * 100));
  }

  function finish() {
    drag.current = null;
    setDragging(false);
  }

  const surface: CSSProperties = { isolation: "isolate" };
  if (mode !== "side-by-side") surface.display = "grid";
  if (draggable) {
    // Sideways drags belong to the comparison; vertical ones still scroll the page.
    surface.touchAction = "pan-y pinch-zoom";
    surface.userSelect = "none";
  }

  const Part = partElement(as, "div");
  return (
    <Part
      data-comp0="media-compare-surface"
      {...props}
      data-mode={mode}
      data-dragging={dataAttr(dragging)}
      style={
        { ...style, ...surface, "--comp0-media-compare-position": `${position}%` } as CSSProperties
      }
      onDragStart={(event) => {
        onDragStart?.(event);
        // The browser would otherwise drag a copy of the image away.
        if (draggable) event.preventDefault();
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (!draggable || event.defaultPrevented || event.button !== 0 || drag.current) return;
        if (isInteractiveTarget(event.target)) return;
        // Holding the handle off its center must not make it jump.
        const target = event.target as Element;
        const handle = target.closest("[data-comp0='media-compare-handle']");
        const box = event.currentTarget.getBoundingClientRect();
        let offset = 0;
        if (handle) offset = event.clientX - (box.left + (box.width * position) / 100);
        drag.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          offset,
          moved: false,
        };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        const current = drag.current;
        if (!current || current.pointerId !== event.pointerId) return;
        if (!current.moved) {
          if (Math.abs(event.clientX - current.startX) < dragThreshold) return;
          current.moved = true;
          setDragging(true);
        }
        moveTo(event.currentTarget, event.clientX - current.offset);
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        const current = drag.current;
        if (!current || current.pointerId !== event.pointerId) return;
        // A tap acts on release, so sliding off or starting to scroll cancels it.
        if (!current.moved) moveTo(event.currentTarget, event.clientX - current.offset);
        finish();
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        if (drag.current?.pointerId === event.pointerId) finish();
      }}
      onLostPointerCapture={(event) => {
        onLostPointerCapture?.(event);
        if (drag.current?.pointerId === event.pointerId) finish();
      }}
    />
  );
}
