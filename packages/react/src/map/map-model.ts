import type { Warn } from "../internal/dev.js";

export type MapBounds = { west: number; east: number; north: number; south: number };
export type MapPoint = { longitude: number; latitude: number };
export type MapView = MapPoint & { zoom: number };
export type MapAction = "north" | "south" | "east" | "west" | "zoom-in" | "zoom-out" | "reset";

const world: MapBounds = { west: -180, east: 180, south: -90, north: 90 };

export function mapBounds(warn: Warn, bounds: MapBounds = world) {
  const { west, east, north, south } = bounds;
  if (
    west >= -180 &&
    east <= 180 &&
    west < east &&
    south >= -90 &&
    north <= 90 &&
    south < north &&
    [west, east, north, south].every(Number.isFinite)
  )
    return bounds;
  warn(
    "Map:bounds",
    "Map requires increasing west/east and south/north bounds in degrees. Using the full world.",
  );
  return world;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max));
}

export function fitView(bounds: MapBounds, view: MapView): MapView {
  const zoom = clamp(view.zoom, 1, 32);
  const x = (bounds.east - bounds.west) / (2 * zoom);
  const y = (bounds.north - bounds.south) / (2 * zoom);
  return {
    zoom,
    longitude: clamp(view.longitude, bounds.west + x, bounds.east - x),
    latitude: clamp(view.latitude, bounds.south + y, bounds.north - y),
  };
}

export function mapView(warn: Warn, bounds: MapBounds, view?: MapView) {
  if (
    view &&
    Number.isFinite(view.zoom) &&
    view.zoom > 0 &&
    Number.isFinite(view.latitude) &&
    Number.isFinite(view.longitude)
  )
    return fitView(bounds, view);
  if (view)
    warn("Map:view", "Map requires finite coordinates and positive zoom. Showing the full layer.");
  return {
    longitude: (bounds.east + bounds.west) / 2,
    latitude: (bounds.north + bounds.south) / 2,
    zoom: 1,
  };
}

// Decimal geographic bounds can put a point on the edge a fraction of a pixel outside.
function snapEdge(position: number) {
  if (Math.abs(position) < 1e-10) return 0;
  if (Math.abs(1 - position) < 1e-10) return 1;
  return position;
}

/** Equirectangular layer. Positions are fractions of the viewport, independent of its pixel size. */
export function project(bounds: MapBounds, view: MapView, point: MapPoint) {
  return {
    x: snapEdge(
      0.5 + ((point.longitude - view.longitude) * view.zoom) / (bounds.east - bounds.west),
    ),
    y: snapEdge(
      0.5 + ((view.latitude - point.latitude) * view.zoom) / (bounds.north - bounds.south),
    ),
  };
}

export function pan(bounds: MapBounds, view: MapView, x: number, y: number) {
  return fitView(bounds, {
    ...view,
    longitude: view.longitude + (x * (bounds.east - bounds.west)) / view.zoom,
    latitude: view.latitude - (y * (bounds.north - bounds.south)) / view.zoom,
  });
}

export function move(
  bounds: MapBounds,
  view: MapView,
  home: MapView,
  action: MapAction,
  warn?: Warn,
) {
  switch (action) {
    case "reset":
      return home;
    case "north":
      return pan(bounds, view, 0, -0.25);
    case "south":
      return pan(bounds, view, 0, 0.25);
    case "west":
      return pan(bounds, view, -0.25, 0);
    case "east":
      return pan(bounds, view, 0.25, 0);
    case "zoom-in":
      return fitView(bounds, { ...view, zoom: view.zoom * 2 });
    case "zoom-out":
      return fitView(bounds, { ...view, zoom: view.zoom / 2 });
    default:
      warn?.("MapControl:action", "Unknown MapControl action. The control will be unavailable.");
      return view;
  }
}

export function sameView(a: MapView, b: MapView) {
  return a.latitude === b.latitude && a.longitude === b.longitude && a.zoom === b.zoom;
}
