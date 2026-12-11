import { act, Fragment, useState } from "react";
import { afterAll, afterEach, beforeAll, expect, it, vi } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { expectNoAxeViolations } from "../../test/axe.js";
import { cleanupRoots, render } from "../../test/render.js";
import {
  VideoReview,
  VideoReviewCapture,
  VideoReviewMarker,
  VideoReviewMedia,
  VideoReviewPreview,
  VideoReviewScrubber,
  type VideoReviewAnnotation,
} from "./index.js";

let clip: string;
beforeAll(async () => {
  const response = await fetch("/apps/docs/public/video-review-demo.webm");
  const source = new Blob([await response.arrayBuffer()], { type: "video/webm" });
  clip = URL.createObjectURL(source);
});
afterEach(cleanupRoots);
afterAll(() => URL.revokeObjectURL(clip));

function focus(name: string, role: "slider" | "button") {
  const target = page.getByRole(role, { name });
  act(() => (target.element() as HTMLElement).focus());
  return target;
}

it("moves the playhead with the scrubber and keeps its value text current", async () => {
  const { container } = render(
    <VideoReview>
      <VideoReviewMedia src={clip} preload="auto" />
      <VideoReviewScrubber aria-label="Video position" step={1} />
    </VideoReview>,
  );
  const video = container.querySelector("video")!;
  const slider = page.getByRole("slider", { name: "Video position" });
  await expect.element(slider).toBeEnabled();
  focus("Video position", "slider");
  await userEvent.keyboard("{ArrowRight}{ArrowRight}");
  await expect.element(slider).toHaveValue("2");
  await expect.poll(() => (video.seeking ? undefined : video.currentTime)).toBe(2);
  await expect.element(slider).toHaveAttribute("aria-valuetext", "0:02.00 of 0:12.00");
  await userEvent.keyboard("{End}");
  await expect.element(slider).toHaveValue("12");
  await expectNoAxeViolations(container, "video review after scrubbing");
});

it("lets the host localize the announced time", async () => {
  render(
    <VideoReview>
      <VideoReviewMedia src={clip} preload="auto" />
      <VideoReviewScrubber aria-label="Position" aria-valuetext="Zwei Sekunden" />
      <VideoReviewMarker
        value="note"
        annotation={{ kind: "frame", time: 2 }}
        aria-description="Einzelbild bei 2 Sekunden"
      >
        Note
      </VideoReviewMarker>
    </VideoReview>,
  );
  await expect.element(page.getByRole("slider")).toHaveAttribute("aria-valuetext", "Zwei Sekunden");
  await expect
    .element(page.getByRole("button", { name: "Note" }))
    .toHaveAccessibleDescription("Einzelbild bei 2 Sekunden");
});

it("captures the actual playhead when another seek supersedes the scrubber's", async () => {
  const create = vi.fn();
  const { container } = render(
    <VideoReview onCreate={create}>
      <VideoReviewMedia src={clip} preload="auto" />
      <VideoReviewScrubber aria-label="Video position" step={1} />
      <VideoReviewCapture edge="frame">Use frame</VideoReviewCapture>
    </VideoReview>,
  );
  const video = container.querySelector("video")!;
  const slider = page.getByRole("slider");
  await expect.element(slider).toBeEnabled();
  focus("Video position", "slider");
  // The native controls (or the host) seek again before the scrubber's seek finishes.
  const supersede = () => {
    video.currentTime = 4;
  };
  document.addEventListener("input", supersede, { once: true });
  try {
    await userEvent.keyboard("{ArrowRight}");
  } finally {
    document.removeEventListener("input", supersede);
  }
  await expect.poll(() => (video.seeking ? undefined : video.currentTime)).toBe(4);
  await expect.element(slider).toHaveValue("4");
  await userEvent.click(page.getByRole("button", { name: "Use frame" }));
  expect(create).toHaveBeenCalledExactlyOnceWith({ kind: "frame", time: 4 });
});

it("captures a frame and builds a segment from either boundary", async () => {
  const create = vi.fn();
  const { container } = render(
    <VideoReview onCreate={create}>
      <VideoReviewMedia src={clip} preload="auto" />
      <VideoReviewScrubber aria-label="Video position" step={1} />
      <VideoReviewCapture edge="frame">Use frame</VideoReviewCapture>
      <VideoReviewCapture edge="start">Set start</VideoReviewCapture>
      <VideoReviewCapture edge="end">Set end</VideoReviewCapture>
      <VideoReviewPreview data-testid="preview" />
    </VideoReview>,
  );
  const video = container.querySelector("video")!;
  const slider = page.getByRole("slider");
  await expect.element(slider).toBeEnabled();
  focus("Video position", "slider");
  await userEvent.keyboard("{ArrowRight}{ArrowRight}");
  await expect.poll(() => (video.seeking ? undefined : video.currentTime)).toBe(2);

  await userEvent.click(page.getByRole("button", { name: "Use frame" }));
  expect(create).toHaveBeenLastCalledWith({ kind: "frame", time: 2 });

  await userEvent.click(page.getByRole("button", { name: "Set start" }));
  expect(create).toHaveBeenLastCalledWith({ kind: "segment", start: 2, end: 2 });
  focus("Video position", "slider");
  await userEvent.keyboard("{ArrowRight}{ArrowRight}");
  await expect.element(slider).toHaveValue("4");
  await userEvent.click(page.getByRole("button", { name: "Set end" }));
  expect(create).toHaveBeenLastCalledWith({ kind: "segment", start: 2, end: 4 });

  const preview = page.getByTestId("preview");
  await expect.element(preview).toHaveAttribute("data-kind", "segment");
  const style = (preview.element() as HTMLElement).style;
  expect(Number.parseFloat(style.getPropertyValue("--comp0-video-review-start"))).toBeCloseTo(
    (2 / 12) * 100,
  );
  expect(Number.parseFloat(style.getPropertyValue("--comp0-video-review-end"))).toBeCloseTo(
    (4 / 12) * 100,
  );

  await video.play();
  await userEvent.click(page.getByRole("button", { name: "Use frame" }));
  expect(video.paused).toBe(true);
  await expectNoAxeViolations(container, "video review after capturing");
});

it("captures into a draft the host also edits", async () => {
  const create = vi.fn();
  function Review() {
    const [draft, setDraft] = useState<VideoReviewAnnotation>({ kind: "frame", time: 0 });
    return (
      <VideoReview
        draft={draft}
        onCreate={(next) => {
          create(next);
          setDraft(next);
        }}
      >
        <VideoReviewMedia src={clip} preload="auto" />
        <VideoReviewScrubber aria-label="Video position" step={1} />
        <button type="button" onClick={() => setDraft({ kind: "segment", start: 1, end: 8 })}>
          Select the opening
        </button>
        <VideoReviewCapture edge="start">Set start</VideoReviewCapture>
        <VideoReviewPreview data-testid="preview" />
      </VideoReview>
    );
  }
  const { container } = render(<Review />);
  const slider = page.getByRole("slider");
  await expect.element(slider).toBeEnabled();
  const preview = page.getByTestId("preview");
  await expect.element(preview).toHaveAttribute("data-kind", "frame");
  await userEvent.click(page.getByRole("button", { name: "Select the opening" }));
  await expect.element(preview).toHaveAttribute("data-kind", "segment");

  focus("Video position", "slider");
  await userEvent.keyboard("{ArrowRight}{ArrowRight}");
  await expect.element(slider).toHaveValue("2");
  await userEvent.click(page.getByRole("button", { name: "Set start" }));
  expect(create).toHaveBeenCalledExactlyOnceWith({ kind: "segment", start: 2, end: 8 });
  await expectNoAxeViolations(container, "video review with a host draft");
});

it("falls back to the first frame when the host's draft is invalid", async () => {
  const create = vi.fn();
  const warn = vi.spyOn(console, "error").mockImplementation(() => {});
  render(
    <VideoReview draft={{ kind: "segment", start: 1, end: Number.NaN }} onCreate={create}>
      <VideoReviewMedia src={clip} preload="auto" />
      <VideoReviewScrubber aria-label="Video position" step={1} />
      <VideoReviewCapture edge="start">Set start</VideoReviewCapture>
      <VideoReviewPreview data-testid="preview" />
    </VideoReview>,
  );
  const slider = page.getByRole("slider");
  await expect.element(slider).toBeEnabled();
  await expect.element(page.getByTestId("preview")).toHaveAttribute("data-kind", "frame");
  expect(warn).toHaveBeenCalledWith(expect.stringContaining("VideoReview requires a draft"));
  warn.mockRestore();
  focus("Video position", "slider");
  await userEvent.keyboard("{ArrowRight}");
  await expect.element(slider).toHaveValue("1");
  await userEvent.click(page.getByRole("button", { name: "Set start" }));
  expect(create).toHaveBeenCalledExactlyOnceWith({ kind: "segment", start: 1, end: 1 });
});

it("selects a marker, pauses, and seeks to its start", async () => {
  const change = vi.fn();
  const warn = vi.spyOn(console, "error").mockImplementation(() => {});
  const { container } = render(
    <VideoReview onChange={change}>
      <VideoReviewMedia src={clip} preload="auto" />
      <VideoReviewScrubber aria-label="Video position" />
      <VideoReviewMarker value="frame" annotation={{ kind: "frame", time: 3 }}>
        Check the swatch
      </VideoReviewMarker>
      <VideoReviewMarker value="segment" annotation={{ kind: "segment", start: 5, end: 8 }}>
        Review the transition
      </VideoReviewMarker>
      <VideoReviewMarker value="broken" annotation={{ kind: "segment", start: 8, end: 5 }}>
        Broken
      </VideoReviewMarker>
    </VideoReview>,
  );
  const video = container.querySelector("video")!;
  await expect.element(page.getByRole("slider")).toBeEnabled();
  expect(container.querySelector('[data-value="broken"]')).toBeNull();
  expect(warn).toHaveBeenCalledWith(expect.stringContaining("VideoReviewMarker requires"));
  warn.mockRestore();

  await video.play();
  const segment = page.getByRole("button", { name: "Review the transition" });
  await expect.element(segment).toHaveAccessibleDescription("Segment from 0:05.00 to 0:08.00");
  await userEvent.click(segment);
  expect(change).toHaveBeenCalledExactlyOnceWith("segment");
  expect(video.paused).toBe(true);
  await expect.poll(() => (video.seeking ? undefined : video.currentTime)).toBe(5);
  await expect.element(segment).toHaveAttribute("aria-pressed", "true");
  await expect.element(segment).toHaveAttribute("data-selected");
  await expect.element(page.getByRole("slider")).toHaveValue("5");
  await expect
    .element(page.getByRole("button", { name: "Check the swatch" }))
    .not.toHaveAttribute("data-selected");
  await expectNoAxeViolations(container, "video review with a selected marker");
});

it("blocks disabled polymorphic actions with keyboard and pointer input", async () => {
  const change = vi.fn();
  const create = vi.fn();
  const click = vi.fn();
  const keydown = vi.fn();
  const { container } = render(
    <VideoReview onChange={change} onCreate={create}>
      <VideoReviewMedia src={clip} preload="auto" />
      <VideoReviewScrubber aria-label="Video position" step={1} />
      <VideoReviewCapture as={Fragment} edge="frame" disabled onClick={click} onKeyDown={keydown}>
        <a href="#capture" id="capture-test">
          Capture frame
        </a>
      </VideoReviewCapture>
      <VideoReviewMarker
        as={Fragment}
        disabled
        onClick={click}
        onKeyDown={keydown}
        value="frame"
        annotation={{ kind: "frame", time: 2 }}
      >
        <a href="#marker" id="marker-test">
          Open frame
        </a>
      </VideoReviewMarker>
    </VideoReview>,
  );
  await expect.element(page.getByRole("slider")).toBeEnabled();
  for (const name of ["Capture frame", "Open frame"]) {
    const link = page.getByRole("link", { name });
    await expect.element(link).toHaveAttribute("aria-disabled", "true");
    act(() => (link.element() as HTMLElement).focus());
    await userEvent.keyboard("{Enter}");
    // Playwright's click safety correctly blocks ARIA-disabled links. The low-level
    // pointer command verifies their actual DOM click behavior as well.
    const element = link.element();
    await commands.pointerSequence([
      { type: "move", selector: `#${element.id}`, x: 2, y: 2 },
      { type: "down" },
      { type: "up" },
    ]);
  }
  expect(change).not.toHaveBeenCalled();
  expect(create).not.toHaveBeenCalled();
  expect(click).not.toHaveBeenCalled();
  expect(keydown).not.toHaveBeenCalled();
  expect(container.querySelector("video")!.currentTime).toBe(0);
});
