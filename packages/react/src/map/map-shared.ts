import { createRequiredContext } from "../internal/context.js";
import type { MapBounds, MapView } from "./map-model.js";

export const [MapContext, useMapContext] = createRequiredContext<{
  bounds: MapBounds;
  home: MapView;
  view: MapView;
  changeView: (view: MapView) => void;
  selected: string | null;
  select: (value: string | null) => void;
}>("Map");
