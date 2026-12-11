import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { disclosure } from "../../test/apg/patterns/disclosure.js";
import {
  FloatingPanel,
  FloatingPanelGroup,
  FloatingPanelSurface,
  FloatingPanelTitle,
  FloatingPanelTrigger,
} from "../index.js";

describeApg("FloatingPanel", disclosure, {
  ui: (
    <FloatingPanelGroup>
      <FloatingPanel>
        <FloatingPanelTrigger>Layers</FloatingPanelTrigger>
        <FloatingPanelSurface>
          <FloatingPanelTitle>Layer list</FloatingPanelTitle>
          <p>Three layers</p>
        </FloatingPanelSurface>
      </FloatingPanel>
    </FloatingPanelGroup>
  ),
  subject: {
    button: page.getByRole("button", { name: "Layers" }),
    content: page.getByRole("dialog", { name: "Layer list" }),
  },
});
