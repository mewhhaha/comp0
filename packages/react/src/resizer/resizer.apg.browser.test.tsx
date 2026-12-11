import { useState } from "react";
import { page } from "vitest/browser";
import { describeApg, gap } from "../../test/apg/harness.js";
import { windowSplitter } from "../../test/apg/patterns/windowsplitter.js";
import { Resizer } from "../index.js";

const splitter = page.getByRole("separator", { name: "Sidebar" });

function Fixture({ orientation }: { orientation: "vertical" | "horizontal" }) {
  const [size, setSize] = useState(180);
  const vertical = orientation === "vertical";
  return (
    <div style={{ display: "flex", flexDirection: vertical ? "row" : "column" }}>
      <div style={vertical ? { width: size } : { height: size }}>Sidebar</div>
      <Resizer
        aria-label="Sidebar"
        orientation={orientation}
        min={0}
        max={320}
        size={size}
        onResize={setSize}
        style={{ display: "block", width: 8, height: 8 }}
      />
      <div>Content</div>
    </div>
  );
}

const exceptions = {
  "aria-controls points at the primary pane": gap("only the app can set it, and no docs say to"),
  "Enter collapses the primary pane and restores it": gap("Enter does nothing"),
};

describeApg("Resizer", windowSplitter, {
  ui: <Fixture orientation="vertical" />,
  subject: { splitter },
  exceptions,
});

describeApg("Horizontal Resizer", windowSplitter, {
  ui: <Fixture orientation="horizontal" />,
  subject: { splitter, horizontal: true },
  exceptions,
});
