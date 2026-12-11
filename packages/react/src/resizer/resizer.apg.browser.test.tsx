import { useState } from "react";
import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { windowSplitter } from "../../test/apg/patterns/windowsplitter.js";
import { Resizer } from "../index.js";

const pane = page.getByTestId("pane");
const splitter = page.getByRole("separator", { name: "Sidebar" });

function Fixture({ orientation }: { orientation: "vertical" | "horizontal" }) {
  const [size, setSize] = useState(180);
  const vertical = orientation === "vertical";
  return (
    <div style={{ display: "flex", flexDirection: vertical ? "row" : "column" }}>
      <div id="sidebar" data-testid="pane" style={vertical ? { width: size } : { height: size }}>
        Sidebar
        <Resizer
          aria-label="Sidebar"
          orientation={orientation}
          min={0}
          max={320}
          size={size}
          onResize={setSize}
          style={{ display: "block", width: 8, height: 8 }}
        />
      </div>
      <div>Content</div>
    </div>
  );
}

describeApg("Resizer", windowSplitter, {
  ui: <Fixture orientation="vertical" />,
  subject: { splitter, pane },
});

describeApg("Horizontal Resizer", windowSplitter, {
  ui: <Fixture orientation="horizontal" />,
  subject: { splitter, pane, horizontal: true },
});
