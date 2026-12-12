import { expect, it, vi } from "vitest";
import { fitView, mapBounds, mapView, move, pan, project } from "./map-model.js";

const bounds = { west: -4, east: 12, south: 41, north: 49 };
const home = { latitude: 45, longitude: 4, zoom: 2 };
it("projects the same geographic point under a dragged pointer at any scale", () => {
  for (const zoom of [2, 3, 8]) {
    const view = { ...home, zoom };
    const shifted = pan(bounds, view, -0.25, 0.125);
    const point = project(bounds, shifted, home);
    expect(point.x).toBeCloseTo(0.75, 12);
    expect(point.y).toBeCloseTo(0.375, 12);
    expect(move(bounds, shifted, home, "reset")).toEqual(home);
  }
});
it("keeps the viewport inside the layer when panning and zooming out at a corner", () => {
  const edge = pan(bounds, home, 1, 1);
  expect(project(bounds, edge, { longitude: 12, latitude: 41 })).toEqual({ x: 1, y: 1 });
  expect(move(bounds, edge, home, "east")).toEqual(edge);
  expect(move(bounds, edge, home, "zoom-out")).toEqual({ ...home, zoom: 1 });
  expect(fitView(bounds, { ...home, zoom: 100 }).zoom).toBe(32);
});
it("warns and fits a safe layer for invalid bounds and nonfinite views", () => {
  const warn = vi.fn();
  const fallback = mapBounds(warn, { ...bounds, west: 12 });
  expect(mapView(warn, fallback, { ...home, latitude: NaN })).toEqual({
    longitude: 0,
    latitude: 0,
    zoom: 1,
  });
  expect(warn).toHaveBeenCalledTimes(2);
});

it("keeps markers visible at the edges of a layer with fractional degree bounds", () => {
  const extent = { west: -4.8, east: -4.7, north: 50.064, south: 50 };
  const full = mapView(vi.fn(), extent);
  expect(project(extent, full, { longitude: extent.west, latitude: extent.north })).toEqual({
    x: 0,
    y: 0,
  });
  expect(project(extent, full, { longitude: extent.east, latitude: extent.south })).toEqual({
    x: 1,
    y: 1,
  });
});
