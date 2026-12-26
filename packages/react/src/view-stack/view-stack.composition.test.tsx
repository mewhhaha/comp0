import { act, useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireClick, render, setup } from "../../test/render.js";
import { ViewStack } from "./ViewStack.js";
import { ViewStackBack } from "./ViewStackBack.js";
import { ViewStackTitle } from "./ViewStackTitle.js";
import { ViewStackTrigger } from "./ViewStackTrigger.js";
import { ViewStackView } from "./ViewStackView.js";

type SettingsProps = {
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
};

function Settings(props: SettingsProps) {
  return (
    <ViewStack {...props}>
      <ViewStackView value="settings" data-testid="settings">
        <ViewStackBack />
        <ViewStackTitle>Settings</ViewStackTitle>
        <ViewStackTrigger value="privacy">Open privacy</ViewStackTrigger>
      </ViewStackView>
      <ViewStackView value="privacy" data-testid="privacy">
        <ViewStackBack />
        <ViewStackTitle>Privacy</ViewStackTitle>
        <ViewStackTrigger value="blocked">Open blocked</ViewStackTrigger>
      </ViewStackView>
      <ViewStackView value="blocked" data-testid="blocked">
        <ViewStackBack />
        <ViewStackTitle>Blocked people</ViewStackTitle>
        <ViewStackTrigger value="settings">Start over</ViewStackTrigger>
      </ViewStackView>
    </ViewStack>
  );
}

const state = (element: HTMLElement) =>
  [
    element.hidden ? "hidden" : "shown",
    element.hasAttribute("inert") ? "inert" : "live",
    element.dataset.direction ?? "still",
  ].join(" ");

describe("view stack", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  it("shows one view, says which way it moved, and names the way back", async () => {
    const onChange = vi.fn();
    const { user, getByTestId, getByRole, queryByRole } = setup(
      <Settings defaultValue={["settings"]} onChange={onChange} />,
    );
    expect(state(getByTestId("settings"))).toBe("shown live still");
    expect(state(getByTestId("privacy"))).toBe("hidden inert still");
    expect(queryByRole("button", { name: /^Back/ })).toBeNull();

    await user.click(getByRole("button", { name: "Open privacy" }));
    expect(onChange).toHaveBeenLastCalledWith(["settings", "privacy"]);
    expect(state(getByTestId("settings"))).toBe("hidden inert forward");
    expect(state(getByTestId("privacy"))).toBe("shown live forward");

    await user.click(getByRole("button", { name: "Open blocked" }));
    await user.click(getByRole("button", { name: "Back to Privacy" }));
    expect(onChange).toHaveBeenLastCalledWith(["settings", "privacy"]);
    expect(state(getByTestId("privacy"))).toBe("shown live back");
    // The view that slides out keeps its button until it is gone.
    expect(getByTestId("blocked").textContent).toContain("Back to Privacy");
  });

  it("returns to an open view when a trigger names it", async () => {
    const onChange = vi.fn();
    const { user, getByRole } = setup(
      <Settings defaultValue={["settings", "privacy", "blocked"]} onChange={onChange} />,
    );
    await user.click(getByRole("button", { name: "Start over" }));
    expect(onChange).toHaveBeenLastCalledWith(["settings"]);
  });

  it("stays on a controlled path until its owner applies the change", async () => {
    const onChange = vi.fn();
    const { user, getByTestId, getByRole } = setup(
      <Settings value={["settings"]} onChange={onChange} />,
    );
    const trigger = getByRole("button", { name: "Open privacy" });
    await user.click(trigger);
    expect(onChange).toHaveBeenCalledWith(["settings", "privacy"]);
    expect(state(getByTestId("settings"))).toBe("shown live still");
    expect(document.activeElement).toBe(trigger);
  });

  it("names an icon button after the view it leads to, and takes a translation", () => {
    const { getByRole } = render(
      <ViewStack defaultValue={["settings", "privacy"]}>
        <ViewStackBack>
          <svg aria-hidden="true" />
        </ViewStackBack>
        <ViewStackView value="settings">
          <ViewStackTitle>Settings</ViewStackTitle>
        </ViewStackView>
        <ViewStackView value="privacy">
          <ViewStackTitle>Privacy</ViewStackTitle>
          <ViewStackBack getLabel={(title) => `Tillbaka till ${title}`} />
        </ViewStackView>
      </ViewStack>,
    );
    expect(getByRole("button", { name: "Back to Settings" })).toBeTruthy();
    expect(getByRole("button", { name: "Tillbaka till Settings" }).textContent).toBe(
      "Tillbaka till Settings",
    );
  });

  it("follows a title that changes, and remembers one whose view unmounted", () => {
    function Folder({ title, covered }: { title: string; covered: boolean }) {
      return (
        <ViewStack value={covered ? ["root", "child"] : ["root"]}>
          {!covered && (
            <ViewStackView value="root">
              <ViewStackTitle>{title}</ViewStackTitle>
            </ViewStackView>
          )}
          <ViewStackView value="child" aria-label="Child">
            <ViewStackBack />
          </ViewStackView>
        </ViewStack>
      );
    }
    const { rerender, getByRole } = render(<Folder title="Files" covered={false} />);
    rerender(<Folder title="Documents" covered={false} />);
    rerender(<Folder title="Documents" covered />);
    expect(getByRole("button").textContent).toBe("Back to Documents");
  });

  it("leaves the view alone for a new-tab click on a link and for a prevented click", () => {
    const onChange = vi.fn();
    const { getByRole } = render(
      <ViewStack defaultValue={["root"]} onChange={onChange}>
        <ViewStackView value="root" aria-label="Root">
          <ViewStackTrigger as="a" href="#child" value="child">
            Link
          </ViewStackTrigger>
          <ViewStackTrigger value="child" onClick={(event) => event.preventDefault()}>
            Guarded
          </ViewStackTrigger>
        </ViewStackView>
      </ViewStack>,
    );
    const link = getByRole("link");
    act(() => {
      link.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey: true }),
      );
    });
    // oxlint-disable-next-line comp0/no-synthetic-events -- one cancelable click is the case here
    fireClick(getByRole("button", { name: "Guarded" }));
    expect(onChange).not.toHaveBeenCalled();
    expect(link.hasAttribute("type")).toBe(false);
  });

  it("hydrates a deep link without a mismatch and then names the way back", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const ui = <Settings defaultValue={["settings", "privacy"]} />;
    const container = document.createElement("div");
    document.body.append(container);
    container.innerHTML = renderToString(ui);
    const back = () => container.querySelectorAll("[data-comp0='view-stack-back']")[0]!;
    expect(back().textContent).toBe("Back");

    let root!: ReturnType<typeof hydrateRoot>;
    await act(async () => {
      root = hydrateRoot(container, ui);
    });
    expect(errors).not.toHaveBeenCalled();
    expect(back().textContent).toBe("Back to Settings");
    expect(document.activeElement).toBe(document.body);
    await act(async () => root.unmount());
  });

  it("reports a path without a view in development", () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<ViewStack>{null}</ViewStack>);
    expect(errors).toHaveBeenCalledWith(expect.stringContaining("at least one value"));
  });

  it("reads a shared back button and trigger in a nested stack from that stack's own path", async () => {
    const onChange = vi.fn();
    const { user, getByRole } = setup(
      <ViewStack defaultValue={["outer"]}>
        <ViewStackView value="outer">
          <ViewStack defaultValue={["a", "b"]} onChange={onChange}>
            <ViewStackBack />
            <ViewStackTrigger value="c">Open c</ViewStackTrigger>
            <ViewStackView value="a">
              <ViewStackTitle>A</ViewStackTitle>
            </ViewStackView>
          </ViewStack>
        </ViewStackView>
      </ViewStack>,
    );
    expect(getByRole("button", { name: "Back to A" })).toBeTruthy();
    await user.click(getByRole("button", { name: "Open c" }));
    expect(onChange).toHaveBeenLastCalledWith(["a", "b", "c"]);
    // Asking for the view on screen is not a move.
    await user.click(getByRole("button", { name: "Open c" }));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("names the way back when one view element is reused for every level", () => {
    const ui = (path: string[]) => (
      <ViewStack value={path}>
        <ViewStackView value={path.at(-1)!}>
          <ViewStackBack />
          <ViewStackTitle>{path.at(-1)}</ViewStackTitle>
        </ViewStackView>
      </ViewStack>
    );
    const { rerender, getByRole } = render(ui(["Docs"]));
    rerender(ui(["Docs", "Photos"]));
    expect(getByRole("button").textContent).toBe("Back to Docs");
  });

  it("keeps the role of a named landmark", () => {
    const { getByRole } = render(
      <ViewStack defaultValue={["menu"]}>
        <ViewStackView as="nav" value="menu" aria-label="Main menu" />
      </ViewStack>,
    );
    expect(getByRole("navigation", { name: "Main menu" })).toBeTruthy();
  });

  it("types the path from the owner's own union", () => {
    type Level = "root" | "child";
    function Owner() {
      const [path, setPath] = useState<Level[]>(["root"]);
      return (
        <ViewStack value={path} onChange={setPath}>
          <ViewStackView value="root" aria-label="Root" />
        </ViewStack>
      );
    }
    expect(render(<Owner />).getByRole("group", { name: "Root" })).toBeTruthy();
  });
});
