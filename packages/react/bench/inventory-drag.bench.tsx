import { describe, it } from "vitest";
import { Inventory, InventoryItem, InventoryMoveHandle } from "../src/index.js";
import { median, mountMeasured, report, type Row, type Sample } from "./measure.js";

// Uses only the public Inventory API, so the same file measures an older commit. A dense 20-column
// grid is dragged by its last item, whose move handle is driven with pointer events. Rows report
// one drag event on average: "within one cell" are events that stay in the cell the item already
// resolved to (the case the resolver should skip), "between cells" move into a new cell each time.

const SIZES = [1000, 2000, 4000];
const REPEATS = 5;
const EVENTS = 10;
const COLUMNS = 20;
const CELL = 40;

function layoutOf(size: number) {
  return Array.from({ length: size }, (_, index) => ({
    value: `item-${index}`,
    column: (index % COLUMNS) + 1,
    row: Math.floor(index / COLUMNS) + 1,
    columnSpan: 1,
    rowSpan: 1,
  }));
}

function drag(size: number, scenario: "within" | "between"): Sample {
  const rows = Math.ceil(size / COLUMNS);
  const view = mountMeasured();
  view.render(
    <Inventory
      aria-label="Bench"
      columns={COLUMNS}
      rows={rows}
      defaultValue={layoutOf(size)}
      style={{ width: COLUMNS * CELL, height: rows * CELL }}
    >
      {layoutOf(size).map((entry, index) => (
        <InventoryItem key={entry.value} value={entry.value}>
          {index === size - 1 ? <InventoryMoveHandle /> : null}
        </InventoryItem>
      ))}
    </Inventory>,
  );
  const handle = view.container.querySelector("button")!;
  // Chromium has no pointer to capture for a synthetic pointerId.
  handle.setPointerCapture = () => {};
  handle.hasPointerCapture = () => false;
  const send = (type: string, x: number, y: number) =>
    handle.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: 1,
        clientX: x,
        clientY: y,
      }),
    );
  // The grid cell the last item starts in, and the offset that lands the item in cell (column, 1).
  const lastColumn = ((size - 1) % COLUMNS) + 1;
  const toCell = (column: number) => ({
    x: (column - lastColumn) * CELL + CELL / 2,
    y: -(rows - 1) * CELL + CELL / 2,
  });
  send("pointerdown", CELL / 2, CELL / 2);
  const first = toCell(1);
  view.measure(() => send("pointermove", first.x, first.y));

  const total: Sample = { commits: 0, renderMs: 0, wallMs: 0 };
  for (let event = 0; event < EVENTS; event += 1) {
    const target = scenario === "within" ? toCell(1) : toCell(2 + event);
    const jitter = scenario === "within" ? (event % 5) + 1 : 0;
    const sample = view.measure(() => send("pointermove", target.x + jitter, target.y + jitter));
    total.commits += sample.commits;
    total.renderMs += sample.renderMs;
    total.wallMs += sample.wallMs;
  }
  send("pointerup", 0, 0);
  view.unmount();
  return {
    commits: total.commits / EVENTS,
    renderMs: total.renderMs / EVENTS,
    wallMs: total.wallMs / EVENTS,
  };
}

function run(scenario: string, sample: (size: number) => Sample): Row[] {
  return SIZES.map((size) => {
    sample(size);
    const samples = Array.from({ length: REPEATS }, () => sample(size));
    return { scenario, size, ...median(samples) };
  });
}

describe("Inventory drag", () => {
  it("measures drag events in a dense grid", { timeout: 600_000 }, () => {
    report("Inventory drag (per pointer move)", [
      ...run("drag within one cell", (size) => drag(size, "within")),
      ...run("drag between cells", (size) => drag(size, "between")),
    ]);
  });
});
