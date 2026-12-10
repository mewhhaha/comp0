import { act, Profiler } from "react";
import { describe, expect, it, vi } from "vitest";
import { render } from "../../test/render.js";
import { mockPointerGeometry, renderInventory } from "../../test/inventory-fixtures.js";
import { Inventory } from "./Inventory.js";
import { InventoryItem } from "./InventoryItem.js";
import { InventoryMoveHandle } from "./InventoryMoveHandle.js";
import { InventoryPreview } from "./InventoryPreview.js";
import { InventoryResizeHandle } from "./InventoryResizeHandle.js";

describe("inventory pointer gestures", () => {
  it("keeps the preview in step with the layout when moves are batched", () => {
    const { container } = render(
      <Inventory
        columns={3}
        rows={1}
        defaultValue={[{ value: "card", column: 1, row: 1, columnSpan: 1, rowSpan: 1 }]}
      >
        <InventoryItem value="card">
          <InventoryMoveHandle />
        </InventoryItem>
        <InventoryPreview />
      </Inventory>,
    );
    const handle = container.querySelector("button")!;
    mockPointerGeometry(container.querySelector("ol")!, handle, { width: 300, height: 100 });
    const pointer = (type: string, clientX: number) => {
      handle.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX }));
    };

    act(() => pointer("pointerdown", 0));
    // Both moves land before the next render, so the second must compare with the queued preview.
    act(() => {
      pointer("pointermove", 101);
      pointer("pointermove", 0);
    });
    const preview = container.querySelector<HTMLElement>("[data-comp0='inventory-preview']");
    expect(handle.closest("li")?.dataset.column).toBe("1");
    expect(preview?.dataset.column).toBe("1");
  });

  it("resolves each snapped proposal once and again when the veto changes", () => {
    const first = vi.fn(() => true);
    const second = vi.fn(() => true);
    const ui = (canChange: () => boolean) => (
      <Inventory
        columns={3}
        rows={1}
        defaultValue={[{ value: "card", column: 1, row: 1, columnSpan: 1, rowSpan: 1 }]}
        canChange={canChange}
      >
        <InventoryItem value="card">
          <InventoryMoveHandle />
        </InventoryItem>
      </Inventory>
    );
    const { container, rerender } = render(ui(first));
    const handle = container.querySelector("button")!;
    mockPointerGeometry(container.querySelector("ol")!, handle, { width: 300, height: 100 });
    const pointer = (type: string, clientX: number) => {
      act(() => {
        handle.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX }));
      });
    };

    pointer("pointerdown", 0);
    pointer("pointermove", 101);
    pointer("pointermove", 102);
    pointer("pointermove", 120);
    expect(first).toHaveBeenCalledTimes(1);

    rerender(ui(second));
    pointer("pointermove", 103);
    expect(second).toHaveBeenCalledTimes(1);
    pointer("pointermove", 104);
    expect(second).toHaveBeenCalledTimes(1);
    pointer("pointermove", 250);
    expect(second).toHaveBeenCalledTimes(2);
    pointer("pointerup", 250);
    expect(handle.closest("li")?.dataset.column).toBe("3");
  });

  it("does not re-render while the pointer stays inside one cell", () => {
    let commits = 0;
    const { container } = render(
      <Profiler id="inventory" onRender={() => commits++}>
        <Inventory
          columns={3}
          rows={1}
          defaultValue={[{ value: "card", column: 1, row: 1, columnSpan: 1, rowSpan: 1 }]}
        >
          <InventoryItem value="card">
            <InventoryMoveHandle />
          </InventoryItem>
        </Inventory>
      </Profiler>,
    );
    const handle = container.querySelector("button")!;
    mockPointerGeometry(container.querySelector("ol")!, handle, { width: 300, height: 100 });
    const pointer = (type: string, clientX: number) => {
      act(() => {
        handle.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX }));
      });
    };

    pointer("pointerdown", 0);
    pointer("pointermove", 101);
    // React may render once more before it bails out of an unchanged state update.
    pointer("pointermove", 102);
    const settled = commits;
    pointer("pointermove", 103);
    pointer("pointermove", 120);
    expect(commits).toBe(settled);
  });

  it("moves with captured pointer geometry and restores a cancelled layout", async () => {
    const { container, onChange } = renderInventory();
    const inventory = container.querySelector<HTMLOListElement>("ol")!;
    const revenue = container.querySelector<HTMLElement>('[data-value="revenue"]')!;
    const move = revenue.querySelector<HTMLButtonElement>("[data-comp0='inventory-move-handle']")!;
    mockPointerGeometry(inventory, move, { width: 600, height: 480 });

    act(() => {
      move.dispatchEvent(
        new MouseEvent("pointerdown", { bubbles: true, cancelable: true, clientX: 0, clientY: 0 }),
      );
      move.dispatchEvent(
        new MouseEvent("pointermove", {
          bubbles: true,
          cancelable: true,
          clientX: 110,
          clientY: 0,
        }),
      );
    });
    expect(revenue.dataset.column).toBe("2");
    expect(revenue.hasAttribute("data-dragging")).toBe(true);
    expect(
      container.querySelector<HTMLElement>("[data-comp0='inventory-preview']")?.dataset.column,
    ).toBe("2");

    act(() => {
      move.dispatchEvent(new MouseEvent("pointercancel", { bubbles: true, cancelable: true }));
    });
    expect(revenue.dataset.column).toBe("1");
    expect(revenue.hasAttribute("data-dragging")).toBe(false);
    expect(container.querySelector("[data-comp0='inventory-preview']")).toBeNull();
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("restores the starting layout when the pointer returns to its starting cell", async () => {
    const { container, onChange } = renderInventory();
    const inventory = container.querySelector<HTMLOListElement>("ol")!;
    const revenue = container.querySelector<HTMLElement>('[data-value="revenue"]')!;
    const conversion = container.querySelector<HTMLElement>('[data-value="conversion"]')!;
    const move = revenue.querySelector<HTMLButtonElement>("[data-comp0='inventory-move-handle']")!;
    mockPointerGeometry(inventory, move, { width: 600, height: 480 });

    act(() => {
      move.dispatchEvent(
        new MouseEvent("pointerdown", { bubbles: true, cancelable: true, clientX: 0, clientY: 0 }),
      );
      move.dispatchEvent(
        new MouseEvent("pointermove", {
          bubbles: true,
          cancelable: true,
          clientX: 110,
          clientY: 0,
        }),
      );
      move.dispatchEvent(
        new MouseEvent("pointermove", {
          bubbles: true,
          cancelable: true,
          clientX: 0,
          clientY: 0,
        }),
      );
    });

    expect(revenue.dataset.column).toBe("1");
    expect(conversion.dataset.column).toBe("4");
    expect(conversion.dataset.row).toBe("1");
    expect(
      container.querySelector<HTMLElement>("[data-comp0='inventory-preview']")?.dataset.column,
    ).toBe("1");
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("clamps pointer movement to the nearest grid edge", async () => {
    const { container } = render(
      <Inventory
        columns={3}
        rows={3}
        defaultValue={[{ value: "card", column: 2, row: 2, columnSpan: 1, rowSpan: 1 }]}
      >
        <InventoryItem value="card" textValue="Card">
          <InventoryMoveHandle />
        </InventoryItem>
        <InventoryPreview />
      </Inventory>,
    );
    const inventory = container.querySelector<HTMLOListElement>("ol")!;
    const card = container.querySelector<HTMLElement>('[data-value="card"]')!;
    const move = card.querySelector<HTMLButtonElement>("button")!;
    mockPointerGeometry(inventory, move, { width: 300, height: 300 });

    act(() => {
      move.dispatchEvent(
        new MouseEvent("pointerdown", { bubbles: true, cancelable: true, clientX: 0, clientY: 0 }),
      );
      move.dispatchEvent(
        new MouseEvent("pointermove", {
          bubbles: true,
          cancelable: true,
          clientX: 1000,
          clientY: -1000,
        }),
      );
    });

    expect(card.dataset.column).toBe("3");
    expect(card.dataset.row).toBe("1");
    const preview = container.querySelector<HTMLElement>("[data-comp0='inventory-preview']")!;
    expect(preview.dataset.column).toBe("3");
    expect(preview.dataset.row).toBe("1");
    expect(preview.hasAttribute("data-invalid-placement")).toBe(false);
  });

  it("clamps pointer resizing to the available grid tracks", async () => {
    const { container } = render(
      <Inventory
        columns={3}
        rows={3}
        defaultValue={[{ value: "card", column: 1, row: 1, columnSpan: 1, rowSpan: 1 }]}
      >
        <InventoryItem value="card" textValue="Card">
          <InventoryResizeHandle />
        </InventoryItem>
        <InventoryPreview />
      </Inventory>,
    );
    const inventory = container.querySelector<HTMLOListElement>("ol")!;
    const card = container.querySelector<HTMLElement>('[data-value="card"]')!;
    const resize = card.querySelector<HTMLButtonElement>("button")!;
    mockPointerGeometry(inventory, resize, { width: 300, height: 300 });

    act(() => {
      resize.dispatchEvent(
        new MouseEvent("pointerdown", { bubbles: true, cancelable: true, clientX: 0, clientY: 0 }),
      );
      resize.dispatchEvent(
        new MouseEvent("pointermove", {
          bubbles: true,
          cancelable: true,
          clientX: 1000,
          clientY: 1000,
        }),
      );
    });

    expect(card.dataset.columnSpan).toBe("3");
    expect(card.dataset.rowSpan).toBe("3");
    const preview = container.querySelector<HTMLElement>("[data-comp0='inventory-preview']")!;
    expect(preview.dataset.columnSpan).toBe("3");
    expect(preview.dataset.rowSpan).toBe("3");
    expect(preview.hasAttribute("data-invalid-placement")).toBe(false);
  });

  it("marks only the preview invalid when displaced items cannot fit anywhere", async () => {
    const { container } = render(
      <Inventory
        columns={2}
        rows={1}
        defaultValue={[
          { value: "first", column: 1, row: 1, columnSpan: 1, rowSpan: 1 },
          { value: "second", column: 2, row: 1, columnSpan: 1, rowSpan: 1 },
        ]}
      >
        <InventoryItem value="first" textValue="First">
          <InventoryResizeHandle />
        </InventoryItem>
        <InventoryItem value="second">Second</InventoryItem>
        <InventoryPreview />
      </Inventory>,
    );
    const inventory = container.querySelector<HTMLOListElement>("ol")!;
    const first = container.querySelector<HTMLElement>('[data-value="first"]')!;
    const resize = first.querySelector<HTMLButtonElement>("button")!;
    mockPointerGeometry(inventory, resize, { width: 200, height: 100 });

    act(() => {
      resize.dispatchEvent(
        new MouseEvent("pointerdown", { bubbles: true, cancelable: true, clientX: 0, clientY: 0 }),
      );
      resize.dispatchEvent(
        new MouseEvent("pointermove", {
          bubbles: true,
          cancelable: true,
          clientX: 100,
          clientY: 0,
        }),
      );
    });

    expect(first.dataset.columnSpan).toBe("1");
    expect(first.hasAttribute("data-invalid-placement")).toBe(false);
    const preview = container.querySelector<HTMLElement>("[data-comp0='inventory-preview']")!;
    expect(preview.dataset.columnSpan).toBe("2");
    expect(preview.hasAttribute("data-invalid-placement")).toBe(true);
    expect(container.querySelector("output")?.textContent).toBe("");

    act(() => {
      resize.dispatchEvent(new MouseEvent("pointerup", { bubbles: true, cancelable: true }));
    });

    expect(container.querySelector("output")?.textContent).toContain("First cannot fit there");
  });
});
