import { act, useState } from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { expectNoAxeViolations } from "../../test/axe.js";
import { cleanupRoots, render } from "../../test/render.js";
import {
  MediaCompare,
  MediaCompareHandle,
  MediaCompareMedia,
  MediaComparePlay,
  type MediaCompareProps,
  MediaCompareScrubber,
  MediaCompareSurface,
  MediaCompareSwitch,
  MediaCompareVersion,
} from "./index.js";

const pixel = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
const box = { width: 200, height: 100 };

function Pictures({ children, ...props }: MediaCompareProps) {
  return (
    <MediaCompare {...props}>
      <MediaCompareSurface data-testid="surface" style={{ position: "relative", width: 200 }}>
        <MediaCompareVersion value="before" data-testid="before">
          <img src={pixel} alt="First draft" style={box} />
        </MediaCompareVersion>
        <MediaCompareVersion value="after" data-testid="after">
          <img src={pixel} alt="Second draft" style={box} />
        </MediaCompareVersion>
        <MediaCompareHandle
          aria-label="Compare drafts"
          style={{
            position: "absolute",
            insetBlock: 0,
            left: "var(--comp0-media-compare-position)",
            width: 20,
            translate: "-50%",
          }}
        />
      </MediaCompareSurface>
      <MediaCompareSwitch>Second draft</MediaCompareSwitch>
      {children}
    </MediaCompare>
  );
}

const handle = () => page.getByRole("slider", { name: "Compare drafts" });

/** A point on the surface, for the real mouse. */
const at = (x: number) => ({ selector: "[data-testid='surface']", x, y: 50 });

afterEach(cleanupRoots);

describe("comparing pictures", () => {
  it("follows a drag that starts anywhere on the picture", async () => {
    const { container } = render(<Pictures />);
    await commands.pointerSequence([
      { type: "move", ...at(150) },
      { type: "down" },
      { type: "move", ...at(100) },
      { type: "move", ...at(40) },
    ]);
    await expect.element(handle()).toHaveAttribute("aria-valuenow", "20");
    await expect.element(page.getByTestId("surface")).toHaveAttribute("data-dragging");
    await commands.pointerSequence([{ type: "up" }]);
    await expect.element(page.getByTestId("surface")).not.toHaveAttribute("data-dragging");
    expect(page.getByTestId("after").element().getAttribute("style")).toContain("20%");
    await expectNoAxeViolations(container, "a wipe after dragging");
  });

  it("keeps the handle under the pointer when it is held off center", async () => {
    render(<Pictures />);
    await commands.pointerSequence([
      { type: "move", ...at(108) },
      { type: "down" },
      { type: "move", ...at(148) },
      { type: "up" },
    ]);
    await expect.element(handle()).toHaveAttribute("aria-valuenow", "70");
  });

  it("moves to a clicked spot, so dragging is never required", async () => {
    render(<Pictures />);
    await commands.pointerSequence([{ type: "move", ...at(60) }, { type: "down" }, { type: "up" }]);
    await expect.element(handle()).toHaveAttribute("aria-valuenow", "30");
  });

  it("stops at the edges when the pointer leaves the picture", async () => {
    render(<Pictures />);
    await commands.pointerSequence([
      { type: "move", ...at(100) },
      { type: "down" },
      { type: "move", ...at(500) },
      { type: "up" },
    ]);
    await expect.element(handle()).toHaveAttribute("aria-valuenow", "100");
  });

  it("leaves a drag to a child that handles its own", async () => {
    const change = vi.fn();
    render(
      <MediaCompare onChange={change}>
        <MediaCompareSurface data-testid="surface" style={{ width: 200 }}>
          <MediaCompareVersion value="before">
            <div style={box} onPointerDown={(event) => event.preventDefault()} />
          </MediaCompareVersion>
        </MediaCompareSurface>
      </MediaCompare>,
    );
    await commands.pointerSequence([
      { type: "move", ...at(20) },
      { type: "down" },
      { type: "move", ...at(120) },
      { type: "up" },
    ]);
    expect(change).not.toHaveBeenCalled();
  });

  it("reports changes without moving when the host keeps its value", async () => {
    const change = vi.fn();
    render(<Pictures value={50} onChange={change} />);
    await commands.pointerSequence([{ type: "move", ...at(20) }, { type: "down" }, { type: "up" }]);
    expect(change).toHaveBeenLastCalledWith(10);
    await expect.element(handle()).toHaveAttribute("aria-valuenow", "50");
  });

  it("offers a handle only in the modes that have a position", async () => {
    const { rerender, container } = render(<Pictures mode="onion-skin" />);
    await expect.element(handle()).toHaveAttribute("aria-valuetext", "50% before, 50% after");
    for (const mode of ["side-by-side", "difference", "switch"] as const) {
      rerender(<Pictures mode={mode} />);
      expect(handle().query()).toBeNull();
      await expectNoAxeViolations(container, mode);
    }
  });

  it("switches which version is there, for everyone", async () => {
    render(<Pictures mode="switch" />);
    const toggle = page.getByRole("button", { name: "Second draft" });
    await expect.element(toggle).toHaveAttribute("aria-pressed", "true");
    expect(page.getByRole("img", { name: "First draft" }).query()).toBeNull();
    await userEvent.click(toggle);
    await expect.element(toggle).toHaveAttribute("aria-pressed", "false");
    await expect.element(page.getByRole("img", { name: "First draft" })).toBeVisible();
    expect(page.getByRole("img", { name: "Second draft" }).query()).toBeNull();
  });

  it("disables the switch while the handle decides what shows", async () => {
    render(<Pictures />);
    await expect.element(page.getByRole("button", { name: "Second draft" })).toBeDisabled();
  });
});

describe("comparing playback", () => {
  let clip: string;
  let sound: string;
  beforeAll(async () => {
    const load = async (path: string, type: string) => {
      const response = await fetch(`/apps/docs/public/${path}`);
      return URL.createObjectURL(new Blob([await response.arrayBuffer()], { type }));
    };
    clip = await load("video-review-demo.webm", "video/webm");
    sound = await load("audio/tidepool.mp3", "audio/mpeg");
  });
  afterAll(() => {
    URL.revokeObjectURL(clip);
    URL.revokeObjectURL(sound);
  });

  type PlayersProps = MediaCompareProps & {
    media?: "audio" | "video";
    first?: string;
  };

  function Players({ media = "video", first, ...props }: PlayersProps) {
    const source = media === "audio" ? sound : clip;
    return (
      <MediaCompare {...props}>
        <MediaCompareSurface>
          <MediaCompareVersion value="before">
            <MediaCompareMedia
              as={media}
              src={first === "" ? undefined : (first ?? source)}
              data-testid="first"
              muted={media === "video"}
            />
          </MediaCompareVersion>
          <MediaCompareVersion value="after">
            <MediaCompareMedia
              as={media}
              src={source}
              data-testid="second"
              muted={media === "video"}
            />
          </MediaCompareVersion>
        </MediaCompareSurface>
        <MediaComparePlay />
        <MediaCompareScrubber aria-label="Position" step={0.1} />
      </MediaCompare>
    );
  }

  const element = (id: string) => page.getByTestId(id).element() as HTMLMediaElement;
  const play = () => page.getByRole("button", { name: "Play both versions" });
  const pause = () => page.getByRole("button", { name: "Pause both versions" });

  it("plays, keeps together and pauses both versions on the same frame", async () => {
    render(<Players />);
    await expect.element(play()).toBeEnabled();
    await userEvent.click(play());
    await expect.poll(() => element("second").currentTime, { timeout: 8000 }).toBeGreaterThan(0.6);
    expect(element("first").paused).toBe(false);
    expect(Math.abs(element("first").currentTime - element("second").currentTime)).toBeLessThan(
      0.35,
    );
    await userEvent.click(pause());
    await expect.element(play()).toBeVisible();
    expect([element("first").paused, element("second").paused]).toEqual([true, true]);
    await expect.poll(() => element("first").currentTime - element("second").currentTime).toBe(0);
  });

  it("seeks both versions with the scrubber", async () => {
    render(<Players />);
    const scrubber = page.getByRole("slider", { name: "Position" });
    await expect.element(scrubber).toBeEnabled();
    await userEvent.fill(scrubber, "4");
    await expect.poll(() => element("first").currentTime).toBe(4);
    await expect.poll(() => element("second").currentTime).toBe(4);
    await expect.element(scrubber).toHaveAttribute("aria-valuetext", "0:04 of 0:12");
  });

  it("follows an element that is played, moved and paused by its own controls", async () => {
    render(<Players />);
    await expect.element(play()).toBeEnabled();
    element("second").currentTime = 3;
    await expect.poll(() => element("first").currentTime).toBe(3);
    await element("second").play();
    await expect.element(pause()).toBeVisible();
    await expect.poll(() => element("first").paused).toBe(false);
    element("first").pause();
    await expect.element(play()).toBeVisible();
    expect(element("second").paused).toBe(true);
  });

  it("starts over from the end", async () => {
    render(<Players />);
    const scrubber = page.getByRole("slider", { name: "Position" });
    await expect.element(scrubber).toBeEnabled();
    await userEvent.fill(scrubber, "12");
    await expect.poll(() => element("second").seeking).toBe(false);
    await userEvent.click(play());
    await expect
      .poll(() => element("second").currentTime, { timeout: 8000 })
      .toSatisfy((time: number) => time > 0.1 && time < 6);
    expect(element("first").paused).toBe(false);
  });

  it("keeps the longer version going after the shorter one has ended", async () => {
    render(<Players media="audio" first={silence(1)} />);
    await expect.element(play()).toBeEnabled();
    const scrubber = page.getByRole("slider", { name: "Position" });
    await userEvent.click(play());
    await expect.poll(() => element("first").ended, { timeout: 8000 }).toBe(true);
    await expect.poll(() => element("second").currentTime, { timeout: 8000 }).toBeGreaterThan(1.5);
    await expect.element(pause()).toBeVisible();
    await expect.element(scrubber).toHaveAttribute("max", String(element("second").duration));
    await userEvent.click(pause());
  });

  it("fades between recordings, and splits their timeline in a wipe", async () => {
    function Modes() {
      const [mode, setMode] = useState<"onion-skin" | "wipe">("onion-skin");
      return (
        <>
          <Players media="audio" mode={mode} value={25} />
          <button type="button" onClick={() => setMode("wipe")}>
            Wipe
          </button>
        </>
      );
    }
    render(<Modes />);
    const scrubber = page.getByRole("slider", { name: "Position" });
    await expect.element(scrubber).toBeEnabled();
    const levels = () => [element("first").volume, element("second").volume];
    expect(levels()).toEqual([0.75, 0.25]);
    await userEvent.click(page.getByRole("button", { name: "Wipe" }));
    await expect.poll(levels).toEqual([1, 0]);
    await userEvent.fill(scrubber, "10");
    await expect.poll(levels).toEqual([0, 1]);
  });

  it("switches by muting where the page cannot set the volume, and unmutes again", async () => {
    const { rerender } = render(<Players media="audio" mode="switch" shown="after" />);
    await expect.element(play()).toBeEnabled();
    // iOS ignores writes to volume and always reports 1.
    for (const id of ["first", "second"]) {
      Object.defineProperty(element(id), "volume", { get: () => 1, set: () => {} });
    }
    const muted = () => [element("first").muted, element("second").muted];
    rerender(<Players media="audio" mode="switch" shown="before" />);
    expect(muted()).toEqual([false, true]);
    rerender(<Players media="audio" mode="switch" shown="after" />);
    expect(muted()).toEqual([true, false]);
    rerender(<Players media="audio" mode="switch" shown="before" />);
    expect(muted()).toEqual([false, true]);
  });

  it("lets go of the held version when the one it waits for fails", async () => {
    render(<Players />);
    await expect.element(play()).toBeEnabled();
    await userEvent.click(play());
    await expect.poll(() => element("first").paused).toBe(false);
    act(() => void element("first").dispatchEvent(new Event("waiting")));
    expect(element("second").paused).toBe(true);
    Object.defineProperty(element("first"), "error", { value: { code: 2 } });
    act(() => void element("first").dispatchEvent(new Event("error")));
    await expect.poll(() => element("second").paused).toBe(false);
  });

  it("joins in when the other version started before this one had loaded", async () => {
    const { rerender } = render(<Players first="" />);
    await expect.poll(() => element("second").readyState).toBeGreaterThan(0);
    await element("second").play();
    rerender(<Players first={clip} />);
    await expect.element(pause()).toBeVisible();
    await expect.poll(() => element("first").paused).toBe(false);
  });

  it("stays usable when one version fails to load", async () => {
    render(<Players first="data:video/webm;base64,AAAA" />);
    await expect.element(play()).toBeEnabled();
    await userEvent.click(play());
    await expect.poll(() => element("second").currentTime, { timeout: 8000 }).toBeGreaterThan(0.2);
  });
});

/** An 8-bit mono WAV with nothing in it. */
function silence(seconds: number) {
  const rate = 8000;
  const bytes = new Uint8Array(44 + rate * seconds).fill(128);
  const view = new DataView(bytes.buffer);
  const text = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i += 1) view.setUint8(offset + i, value.charCodeAt(i));
  };
  text(0, "RIFF");
  view.setUint32(4, 36 + rate * seconds, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  text(36, "data");
  view.setUint32(40, rate * seconds, true);
  return URL.createObjectURL(new Blob([bytes], { type: "audio/wav" }));
}
