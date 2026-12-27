import { act } from "react";
import { virtual } from "@guidepup/virtual-screen-reader";
import { describe, expect, it, vi } from "vitest";
import { setup } from "../../test/render.js";
import { Label, TextField } from "../index.js";
import {
  ShortcutRecorder,
  ShortcutRecorderClear,
  ShortcutRecorderStatus,
  ShortcutRecorderTrigger,
  ShortcutRecorderValue,
  type ShortcutRecorderProps,
} from "./index.js";

function Fixture(props: ShortcutRecorderProps) {
  return (
    <form>
      <ShortcutRecorder {...props}>
        <ShortcutRecorderTrigger aria-label="Search shortcut">
          <ShortcutRecorderValue>Not set</ShortcutRecorderValue>
        </ShortcutRecorderTrigger>
        <ShortcutRecorderClear>Clear</ShortcutRecorderClear>
        <ShortcutRecorderStatus />
      </ShortcutRecorder>
      <button type="reset">Reset</button>
    </form>
  );
}

const trigger = () =>
  document.querySelector<HTMLElement>("[data-comp0=shortcut-recorder-trigger]")!;
const recording = () => trigger().getAttribute("aria-pressed") === "true";

describe("shortcut recorder composition", () => {
  it("records the next shortcut and keeps it from the page", async () => {
    const onChange = vi.fn();
    const pageShortcut = vi.fn();
    document.addEventListener("keydown", pageShortcut);
    const { getByRole, user } = setup(<Fixture onChange={onChange} />);
    expect(trigger().textContent).toBe("Not set");
    act(() => trigger().focus());
    await user.keyboard("{Enter}");
    expect(recording()).toBe(true);
    expect(getByRole("status").textContent).toContain("Press the new shortcut");
    pageShortcut.mockClear();

    await user.keyboard("{Control>}{Shift>}");
    expect(trigger().querySelector("[aria-label]")!.getAttribute("aria-label")).toBe("Ctrl+Shift");
    await user.keyboard("k{/Shift}{/Control}");
    expect(onChange).toHaveBeenCalledExactlyOnceWith("Mod+Shift+K");
    expect(recording()).toBe(false);
    expect(pageShortcut).not.toHaveBeenCalled();
    document.removeEventListener("keydown", pageShortcut);
  });

  it("cancels with Escape, Tab, or a click elsewhere", async () => {
    const onChange = vi.fn();
    const { getByRole, user } = setup(<Fixture defaultValue="Mod+K" onChange={onChange} />);
    await user.click(trigger());
    await user.keyboard("{Escape}");
    expect(recording()).toBe(false);
    expect(document.activeElement).toBe(trigger());

    await user.keyboard("{Enter}");
    await user.tab();
    expect(recording()).toBe(false);
    expect(document.activeElement).toBe(getByRole("button", { name: "Clear" }));

    await user.click(trigger());
    await user.click(getByRole("button", { name: "Reset" }));
    expect(recording()).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("does not start again when Space is released after recording it", async () => {
    const onChange = vi.fn();
    const { user } = setup(<Fixture onChange={onChange} />);
    await user.click(trigger());
    await user.keyboard("{Control>} {/Control}");
    expect(onChange).toHaveBeenCalledWith("Mod+Space");
    expect(recording()).toBe(false);
  });

  it("waits for a modifier unless single keys are allowed", async () => {
    const onChange = vi.fn();
    const { user, rerender } = setup(<Fixture onChange={onChange} />);
    await user.click(trigger());
    await user.keyboard("k{Shift>}k{/Shift}");
    expect(onChange).not.toHaveBeenCalled();
    expect(recording()).toBe(true);
    await user.keyboard("{F2}");
    expect(onChange).toHaveBeenLastCalledWith("F2");

    rerender(<Fixture onChange={onChange} allowSingleKeys />);
    await user.click(trigger());
    await user.keyboard("k");
    expect(onChange).toHaveBeenLastCalledWith("K");
  });

  it("warns about a shortcut in use, however it is written", async () => {
    const { getByRole, container, user } = setup(<Fixture taken={{ "Shift+Mod+p": "Print" }} />);
    await user.click(trigger());
    await user.keyboard("{Control>}{Shift>}p{/Shift}{/Control}");
    expect(getByRole("status").textContent).toBe("Already used by Print.");
    expect(trigger().getAttribute("aria-describedby")).toBe(getByRole("status").id);
    expect(container.querySelector("[data-comp0=shortcut-recorder][data-conflict]")).toBeTruthy();
  });

  it("clears the shortcut and returns focus", async () => {
    const onChange = vi.fn();
    const { getByRole, queryByRole, user } = setup(
      <Fixture defaultValue="Mod+K" onChange={onChange} />,
    );
    await user.click(getByRole("button", { name: "Clear" }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith("");
    expect(queryByRole("button", { name: "Clear" })).toBeNull();
    expect(document.activeElement).toBe(trigger());
  });

  it("submits its value and follows a form reset", async () => {
    const { getByRole, container, user } = setup(<Fixture name="keys" defaultValue="Mod+K" />);
    const submitted = () => new FormData(container.querySelector("form")!).get("keys");
    await user.click(trigger());
    await user.keyboard("{Alt>}j{/Alt}");
    expect(submitted()).toBe("Alt+J");
    await user.click(getByRole("button", { name: "Reset" }));
    expect(submitted()).toBe("Mod+K");
  });

  it("takes its name from a field's label and says the shortcut after it", async () => {
    const { container } = setup(
      <TextField>
        <Label>Open search</Label>
        <ShortcutRecorder defaultValue="Mod+K">
          <ShortcutRecorderTrigger>
            <ShortcutRecorderValue />
          </ShortcutRecorderTrigger>
        </ShortcutRecorder>
      </TextField>,
    );
    await act(() => virtual.start({ container }));
    await act(async () => trigger().focus());
    expect(await virtual.lastSpokenPhrase()).toContain("Open search Ctrl+K");
    await act(() => virtual.stop());
  });
});
