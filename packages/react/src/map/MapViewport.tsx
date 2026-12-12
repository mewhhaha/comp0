import { useRef, useState, type ComponentProps } from "react";
import { dataAttr } from "@comp0/core";
import { isInteractiveTarget } from "../internal/interactive-target.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { move, pan, project, type MapAction, type MapView } from "./map-model.js";
import { useMapContext } from "./map-shared.js";

const actions = new Map<string, MapAction>([
  ["ArrowLeft", "west"],
  ["ArrowRight", "east"],
  ["ArrowUp", "north"],
  ["ArrowDown", "south"],
  ["+", "zoom-in"],
  ["=", "zoom-in"],
  ["-", "zoom-out"],
  ["Home", "reset"],
]);

type Drag = { pointer: number; x: number; y: number; view: MapView };

export type MapViewportProps = ComponentProps<"div"> & AsProp;

/** A named, focusable window onto the layer. Marker buttons retain their own keys. */
export function MapViewport({
  as,
  style,
  onKeyDown,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  ...props
}: MapViewportProps) {
  const map = useMapContext("MapViewport");
  const drag = useRef<Drag | null>(null);
  const [dragging, setDragging] = useState(false);
  function finish(pointer: number, cancel = false) {
    const start = drag.current;
    if (!start || start.pointer !== pointer) return;
    drag.current = null;
    setDragging(false);
    if (cancel) map.changeView(start.view);
  }
  const Part = partElement(as, "div");
  return (
    <Part
      data-comp0="map-viewport"
      role={props.role ?? "group"}
      tabIndex={0}
      {...props}
      style={{
        position: "relative",
        overflow: "clip",
        touchAction: "pinch-zoom",
        userSelect: "none",
        ...style,
      }}
      data-dragging={dataAttr(dragging)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (
          event.defaultPrevented ||
          event.target !== event.currentTarget ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey
        )
          return;
        if (drag.current && event.key === "Escape") {
          event.preventDefault();
          finish(drag.current.pointer, true);
          return;
        }
        const action = actions.get(event.key);
        if (!action) return;
        event.preventDefault();
        map.changeView(move(map.bounds, map.view, map.home, action));
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (
          event.defaultPrevented ||
          !event.isPrimary ||
          event.button !== 0 ||
          isInteractiveTarget(event.target) ||
          drag.current
        )
          return;
        event.currentTarget.focus({ preventScroll: true });
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = {
          pointer: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          view: map.view,
        };
        setDragging(true);
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        const start = drag.current;
        if (event.defaultPrevented || start?.pointer !== event.pointerId) return;
        const { width, height } = event.currentTarget.getBoundingClientRect();
        if (width && height)
          map.changeView(
            pan(
              map.bounds,
              start.view,
              (start.x - event.clientX) / width,
              (start.y - event.clientY) / height,
            ),
          );
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        finish(event.pointerId);
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        finish(event.pointerId, true);
      }}
      onLostPointerCapture={(event) => {
        onLostPointerCapture?.(event);
        finish(event.pointerId, true);
      }}
    />
  );
}

export type MapLayerProps = ComponentProps<"div"> & AsProp;

/** Decorative map artwork filling the full bounds. Markers are siblings of this part. */
export function MapLayer({ as, style, ...props }: MapLayerProps) {
  const { bounds, view } = useMapContext("MapLayer");
  const { x, y } = project(bounds, view, { latitude: bounds.north, longitude: bounds.west });
  const size = view.zoom * 100 + "%";
  const Part = partElement(as, "div");
  return (
    <Part
      data-comp0="map-layer"
      {...props}
      aria-hidden="true"
      style={{
        position: "absolute",
        left: x * 100 + "%",
        top: y * 100 + "%",
        width: size,
        height: size,
        pointerEvents: "none",
        ...style,
      }}
    />
  );
}
