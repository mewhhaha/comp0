import { act, Activity, StrictMode, type ReactElement } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ListBox, ListBoxOptGroup, ListBoxOption, ListBoxSeparator } from "../index.js";
import { setup } from "../../test/render.js";

const page = (ui: ReactElement) => (
  <>
    <button type="button">Before</button>
    {ui}
    <button type="button">After</button>
  </>
);

function serverRender(ui: ReactElement) {
  const container = document.createElement("div");
  document.body.append(container);
  container.innerHTML = renderToString(ui);
  return container;
}

const tabStops = (container: Element) =>
  [...container.querySelectorAll<HTMLElement>("[role='option'][tabindex='0']")].map(
    (option) => option.dataset.value,
  );

/**
 * On the server and while hydrating, ListBox renders its children once more ahead of the real
 * options, where each option only records its key and disabled state. The real options therefore
 * resolve the roving tab stop in server HTML, without waiting for DOM registration. What a screen
 * reader announces there is covered for every family in `tab-stop.screen-reader.test.tsx`.
 */
describe("ListBox collection pass", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  it("gives the first option the tab stop in server HTML when nothing is selected", () => {
    const container = serverRender(
      <ListBox aria-label="Fruit">
        <ListBoxOption value="apple">Apple</ListBoxOption>
        <ListBoxOption value="pear">Pear</ListBoxOption>
      </ListBox>,
    );

    expect(tabStops(container)).toEqual(["apple"]);
    expect(container.querySelector("[role='listbox']")!.hasAttribute("tabindex")).toBe(false);
  });

  it("falls back to the first enabled option when the value matches no option", () => {
    const container = serverRender(
      <ListBox aria-label="Fruit" defaultValue="missing">
        <ListBoxOption value="apple" disabled>
          Apple
        </ListBoxOption>
        <ListBoxOption value="pear">Pear</ListBoxOption>
        <ListBoxOption value="plum">Plum</ListBoxOption>
      </ListBox>,
    );

    expect(tabStops(container)).toEqual(["pear"]);
  });

  it("keeps the stop on a selected option and skips a disabled selection", () => {
    const selected = serverRender(
      <ListBox aria-label="Fruit" defaultValue="pear">
        <ListBoxOption value="apple">Apple</ListBoxOption>
        <ListBoxOption value="pear">Pear</ListBoxOption>
      </ListBox>,
    );
    const disabledSelection = serverRender(
      <ListBox aria-label="Fruit" defaultValue="pear">
        <ListBoxOption value="apple">Apple</ListBoxOption>
        <ListBoxOption value="pear" disabled>
          Pear
        </ListBoxOption>
      </ListBox>,
    );

    expect(tabStops(selected)).toEqual(["pear"]);
    expect(tabStops(disabledSelection)).toEqual(["apple"]);
  });

  it("collects options through groups, separators, and consumer components", () => {
    const Fruits = () => (
      <>
        <ListBoxOption value="apple" disabled>
          Apple
        </ListBoxOption>
        <ListBoxOption value="pear">Pear</ListBoxOption>
      </>
    );
    const container = serverRender(
      <ListBox aria-label="Food">
        <ListBoxOptGroup aria-label="Fruit">
          <Fruits />
        </ListBoxOptGroup>
        <ListBoxSeparator />
        <ListBoxOption value="kale">Kale</ListBoxOption>
      </ListBox>,
    );

    expect(tabStops(container)).toEqual(["pear"]);
    // The pass leaves nothing behind but its empty, hidden holder: no duplicate parts.
    expect(container.querySelectorAll("[role='option']")).toHaveLength(3);
    expect(container.querySelectorAll("[role='group']")).toHaveLength(1);
    const holder = container.querySelector("[hidden]")!;
    expect(holder.childNodes).toHaveLength(0);
    // It sits ahead of the list, so the list's own children are only what the consumer passed.
    expect(holder.nextElementSibling).toBe(container.querySelector("[role='listbox']"));
  });

  it("hydrates without a mismatch, keeps focus, and removes the pass", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const ui = page(
      <ListBox aria-label="Fruit" defaultValue="missing">
        <ListBoxOption value="apple" disabled>
          Apple
        </ListBoxOption>
        <ListBoxOption value="pear">Pear</ListBoxOption>
      </ListBox>,
    );
    const container = serverRender(ui);
    const pear = container.querySelector<HTMLElement>("[data-value='pear']")!;
    pear.focus();

    let reactRoot!: ReturnType<typeof hydrateRoot>;
    await act(async () => {
      reactRoot = hydrateRoot(container, <StrictMode>{ui}</StrictMode>);
    });

    expect(errors).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(pear);
    expect(container.querySelector<HTMLElement>("[data-value='pear']")).toBe(pear);
    expect(tabStops(container)).toEqual(["pear"]);
    expect(container.querySelector("[hidden]")).toBeNull();
    await act(async () => reactRoot.unmount());
  });

  it("renders no pass on a client-only mount", async () => {
    const container = document.createElement("div");
    document.body.append(container);
    const rendered = vi.fn();
    const Counted = () => {
      rendered();
      return <ListBoxOption value="apple">Apple</ListBoxOption>;
    };
    let reactRoot!: ReturnType<typeof createRoot>;
    await act(async () => {
      reactRoot = createRoot(container);
      reactRoot.render(
        <ListBox aria-label="Fruit">
          <Counted />
        </ListBox>,
      );
    });

    expect(rendered).toHaveBeenCalledTimes(1);
    expect(tabStops(container)).toEqual(["apple"]);
    expect(container.querySelector("[hidden]")).toBeNull();
    await act(async () => reactRoot.unmount());
  });

  it("does not resolve document order while the hydrated ListBox unmounts", async () => {
    const ui = (
      <ListBox aria-label="Options">
        {Array.from({ length: 20 }, (_, index) => (
          <ListBoxOption key={index} value={String(index)}>
            Option {index}
          </ListBoxOption>
        ))}
      </ListBox>
    );
    const container = serverRender(ui);
    let root!: ReturnType<typeof hydrateRoot>;
    await act(async () => {
      root = hydrateRoot(container, <StrictMode>{ui}</StrictMode>);
    });
    expect(tabStops(container)).toEqual(["0"]);

    const compare = vi.spyOn(Node.prototype, "compareDocumentPosition");
    await act(async () => root.unmount());
    expect(compare).not.toHaveBeenCalled();
  });

  it("moves the tab stop when a visible option leaves after the owner reconnects", async () => {
    function Options({ mode, first = true }: { mode: "visible" | "hidden"; first?: boolean }) {
      return (
        <Activity mode={mode}>
          <ListBox aria-label="Fruit">
            {first && <ListBoxOption value="apple">Apple</ListBoxOption>}
            <ListBoxOption value="pear">Pear</ListBoxOption>
          </ListBox>
        </Activity>
      );
    }

    const { container, rerender, unmount } = setup(<Options mode="visible" />);
    expect(tabStops(container)).toEqual(["apple"]);
    await act(async () => rerender(<Options mode="hidden" />));
    await act(async () => rerender(<Options mode="visible" />));
    expect(tabStops(container)).toEqual(["apple"]);
    await act(async () => rerender(<Options mode="visible" first={false} />));
    expect(tabStops(container)).toEqual(["pear"]);
    unmount();
  });
});
