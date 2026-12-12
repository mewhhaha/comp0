import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { button, toggleButton } from "../../test/apg/patterns/button.js";
import { Map, MapControl, MapMarker, MapViewport } from "../index.js";

describeApg("MapMarker", toggleButton, {
  ui: (
    <Map>
      <MapViewport aria-label="Places" style={{ width: 300, height: 180 }}>
        <MapMarker value="pier" latitude={0} longitude={0}>
          Pier
        </MapMarker>
      </MapViewport>
    </Map>
  ),
  subject: { button: page.getByRole("button", { name: "Pier" }) },
});

describeApg("MapControl", button, {
  ui: (
    <Map>
      <MapControl action="zoom-in">Zoom in</MapControl>
    </Map>
  ),
  subject: { button: page.getByRole("button", { name: "Zoom in" }) },
});
