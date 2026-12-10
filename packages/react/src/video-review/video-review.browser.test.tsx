import { act, Fragment } from "react";
import { afterAll, afterEach, beforeAll, expect, it, vi } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { cleanupRoots, render } from "../../test/render.js";
import {
  VideoReview,
  VideoReviewAnnotation,
  VideoReviewCapture,
  VideoReviewMedia,
  VideoReviewScrubber,
} from "./index.js";

let clip: string;
beforeAll(async () => {
  const response = await fetch("/apps/docs/public/video-review-demo.mp4");
  const source = new Blob([await response.arrayBuffer()], { type: "video/mp4" });
  clip = URL.createObjectURL(source);
});
afterEach(cleanupRoots);
afterAll(() => URL.revokeObjectURL(clip));

it("uses the settled position when a host supersedes the scrubber seek", async () => {
  const change = vi.fn();
  const { container } = render(
    <VideoReview onChange={change}>
      <VideoReviewMedia src={clip} preload="auto" />
      <VideoReviewScrubber aria-label="Video position" step={1} />
      <VideoReviewCapture edge="frame">Capture frame</VideoReviewCapture>
    </VideoReview>,
  );
  const video = container.querySelector("video")!;
  const slider = page.getByRole("slider");
  await expect.element(slider).toBeEnabled();
  // Supersede the seek from within the same input turn, before either seek can finish.
  act(() => (slider.element() as HTMLElement).focus());
  // React handles the input at its root before the event reaches the document.
  let wasSeeking = false;
  const supersede = () => {
    wasSeeking = video.seeking;
    video.currentTime = 4;
  };
  document.addEventListener("input", supersede, { once: true });
  try {
    await userEvent.keyboard("{ArrowRight}");
  } finally {
    document.removeEventListener("input", supersede);
  }
  expect(wasSeeking).toBe(true);
  await expect.poll(() => (video.seeking ? undefined : video.currentTime)).toBe(4);
  await expect.element(slider).toHaveValue("4");
  await userEvent.click(page.getByRole("button", { name: "Capture frame" }));
  expect(change).toHaveBeenCalledExactlyOnceWith({ kind: "frame", time: 4 });
});

it("reaches and captures an off-step endpoint and returns to a normal arrow step", async () => {
  const change = vi.fn();
  const { container } = render(
    <VideoReview onChange={change}>
      <VideoReviewMedia src={clip} preload="auto" />
      <VideoReviewScrubber aria-label="Video position" step={0.35} />
      <VideoReviewCapture edge="frame">Capture frame</VideoReviewCapture>
    </VideoReview>,
  );
  const video = container.querySelector("video")!;
  const slider = page.getByRole("slider");
  await expect.element(slider).toBeEnabled();
  act(() => (slider.element() as HTMLElement).focus());
  await userEvent.keyboard("{End}");
  await expect.element(slider).toHaveValue("12");
  await expect.poll(() => video.currentTime).toBe(12);
  await expect.element(slider).toHaveAttribute("aria-valuetext", "0:12.00 of 0:12.00");
  await userEvent.click(page.getByRole("button", { name: "Capture frame" }));
  expect(change).toHaveBeenCalledExactlyOnceWith({ kind: "frame", time: 12 });
  act(() => (slider.element() as HTMLElement).focus());
  await userEvent.keyboard("{ArrowLeft}");
  await expect.element(slider).toHaveValue("11.9");
});

it.each([
  { name: "follows a duration increase on End", supersede: false, expected: 12 },
  { name: "preserves a host seek instead of following End", supersede: true, expected: 4 },
])("$name", async ({ supersede, expected }) => {
  const change = vi.fn();
  const { container } = render(
    <VideoReview onChange={change}>
      <VideoReviewMedia src={clip} preload="auto" />
      <VideoReviewScrubber aria-label="Video position" step={0.35} />
      <VideoReviewCapture edge="frame">Capture frame</VideoReviewCapture>
    </VideoReview>,
  );
  const video = container.querySelector("video")!;
  const slider = page.getByRole("slider");
  await expect.element(slider).toBeEnabled();

  // Chromium can extend the duration as a seek finishes. Keep the real media
  // clock and seek events, and reproduce that change on the bundled clip.
  const duration = vi.spyOn(video, "duration", "get").mockReturnValue(3);
  try {
    video.currentTime = 1;
    await expect.element(slider).toHaveAttribute("max", "3");
    await expect.poll(() => (video.seeking ? undefined : video.currentTime)).toBe(1);

    video.addEventListener("seeking", () => duration.mockRestore(), { once: true });
    const moveToHostPosition = () => {
      video.currentTime = 4;
    };
    if (supersede) document.addEventListener("keydown", moveToHostPosition, { once: true });
    try {
      act(() => (slider.element() as HTMLElement).focus());
      await userEvent.keyboard("{End}");
    } finally {
      document.removeEventListener("keydown", moveToHostPosition);
    }

    await expect.poll(() => (video.seeking ? undefined : video.currentTime)).toBe(expected);
    await expect.element(slider).toHaveAttribute("max", "12");
    await userEvent.click(page.getByRole("button", { name: "Capture frame" }));
    expect(change).toHaveBeenCalledExactlyOnceWith({ kind: "frame", time: expected });
  } finally {
    duration.mockRestore();
  }
});

it("blocks disabled polymorphic actions with keyboard and pointer input", async () => {
  const change = vi.fn();
  const click = vi.fn();
  const keydown = vi.fn();
  const { container } = render(
    <VideoReview onChange={change}>
      <VideoReviewMedia src={clip} preload="auto" />
      <VideoReviewScrubber aria-label="Video position" step={1} />
      <VideoReviewCapture as={Fragment} edge="frame" disabled onClick={click} onKeyDown={keydown}>
        <a href="#capture" id="capture-test">
          Capture frame
        </a>
      </VideoReviewCapture>
      <VideoReviewAnnotation
        as={Fragment}
        disabled
        onClick={click}
        onKeyDown={keydown}
        value="frame"
        position={{ kind: "frame", time: 2 }}
      >
        <a href="#annotation" id="annotation-test">
          Open frame
        </a>
      </VideoReviewAnnotation>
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
  expect(click).not.toHaveBeenCalled();
  expect(keydown).not.toHaveBeenCalled();
  expect(container.querySelector("video")!.currentTime).toBe(0);
});
