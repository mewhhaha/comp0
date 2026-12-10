import { act } from "react";
import { commands, page, userEvent } from "vitest/browser";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.js";
import { cleanupRoots, render } from "../../test/render.js";
import {
  ImageReview,
  ImageReviewComment,
  ImageReviewMarker,
  ImageReviewPreview,
  ImageReviewSurface,
  type ImageReviewProps,
} from "./index.js";

const pixel = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

const place = {
  position: "absolute",
  left: "var(--comp0-image-review-x)",
  top: "var(--comp0-image-review-y)",
} as const;
const pointStyle = { ...place, translate: "-50% -50%" } as const;
const regionStyle = {
  ...place,
  width: "var(--comp0-image-review-width)",
  height: "var(--comp0-image-review-height)",
} as const;

function Review({ width = 300, ...props }: ImageReviewProps & { width?: number }) {
  return (
    <ImageReview {...props}>
      <button type="button">Before review</button>
      <ImageReviewSurface
        aria-label="Annotation area"
        style={{ position: "relative", width, marginInlineStart: 50 }}
      >
        <img
          src={pixel}
          alt="Sample artwork"
          draggable={false}
          style={{ display: "block", width: "100%", aspectRatio: "3/2" }}
        />
        <ImageReviewMarker
          value="point"
          annotation={{ kind: "point", x: 0.25, y: 0.5 }}
          style={pointStyle}
        >
          Ink marker
        </ImageReviewMarker>
        <ImageReviewMarker
          value="region"
          annotation={{ kind: "region", x: 0.5, y: 0.25, width: 0.25, height: 0.25 }}
          style={regionStyle}
        >
          Print region
        </ImageReviewMarker>
        <ImageReviewPreview />
      </ImageReviewSurface>
      <ImageReviewComment value="point">Ink comment</ImageReviewComment>
      <ImageReviewComment value="region">Print comment</ImageReviewComment>
    </ImageReview>
  );
}

describe("image review", () => {
  afterEach(cleanupRoots);
  it("links keyboard-accessible markers and comments and positions them after resizing", async () => {
    const { rerender } = render(<Review />);
    const point = page.getByRole("button", { name: "Ink marker" });
    const region = page.getByRole("button", { name: "Print region" });
    const regionComment = page.getByRole("button", { name: "Print comment" });
    const surface = page.getByRole("group", { name: "Annotation area" });
    const checkPlacement = () => {
      const area = surface.element().getBoundingClientRect();
      const marker = point.element().getBoundingClientRect();
      const box = region.element().getBoundingClientRect();
      expect(marker.left + marker.width / 2 - area.left).toBeCloseTo(area.width / 4, 0);
      expect(marker.top + marker.height / 2 - area.top).toBeCloseTo(area.height / 2, 0);
      expect(box.left - area.left).toBeCloseTo(area.width / 2, 0);
      expect(box.top - area.top).toBeCloseTo(area.height / 4, 0);
      expect(box.width).toBeCloseTo(area.width / 4, 0);
      expect(box.height).toBeCloseTo(area.height / 4, 0);
    };
    checkPlacement();
    rerender(<Review width={180} />);
    checkPlacement();

    await act(async () => page.getByRole("button", { name: "Before review" }).click());
    await act(async () => userEvent.tab());
    expect(document.activeElement).toBe(point.element());
    await act(async () => userEvent.keyboard("{Enter}"));
    await expect
      .element(page.getByRole("button", { name: "Ink comment" }))
      .toHaveAttribute("aria-pressed", "true");
    await act(async () => regionComment.click());
    await expect.element(region).toHaveAttribute("aria-pressed", "true");
    await expect.element(point).toHaveAttribute("aria-pressed", "false");
    await expectNoAxeViolations(document.body, "image review with a selected annotation");
  });

  it("creates a keyboard point and region and supports clearing the first corner", async () => {
    const onCreate = vi.fn();
    const { rerender } = render(<Review mode="point" onCreate={onCreate} />);
    const surface = page.getByRole("group", { name: "Annotation area" });

    await act(async () => page.getByRole("button", { name: "Before review" }).click());
    await act(async () => userEvent.tab());
    expect(document.activeElement).toBe(surface.element());
    await act(async () => userEvent.keyboard("{ArrowRight}{Enter}"));
    expect(onCreate).toHaveBeenLastCalledWith({ kind: "point", x: 0.51, y: 0.5 });

    rerender(<Review mode="region" onCreate={onCreate} />);
    await act(async () => userEvent.keyboard("{Enter}{Escape}"));
    expect(onCreate).toHaveBeenCalledTimes(1);
    expect(page.getByRole("status").element().textContent).not.toContain("First corner set");
    await act(async () => userEvent.keyboard("{Enter}"));
    expect(page.getByRole("status").element().textContent).toContain("First corner set.");
    await expectNoAxeViolations(document.body, "image review during keyboard region creation");
    await act(async () => userEvent.keyboard("{Shift>}{ArrowRight}{ArrowDown}{/Shift}{Enter}"));
    expect(onCreate).toHaveBeenCalledTimes(2);
    const region = onCreate.mock.lastCall?.[0];
    expect(region).toMatchObject({ kind: "region", x: 0.51, y: 0.5 });
    expect(region.width).toBeCloseTo(0.1);
    expect(region.height).toBeCloseTo(0.1);
  });

  it("creates points, two-click regions, and reverse-drag regions in image coordinates", async () => {
    const onCreate = vi.fn();
    const { rerender } = render(<Review mode="point" onCreate={onCreate} />);
    const surface = '[data-comp0="image-review-surface"]';
    await act(async () =>
      commands.pointerSequence([
        { type: "move", selector: surface, x: 60, y: 40 },
        { type: "down" },
        { type: "up" },
      ]),
    );
    expect(onCreate).toHaveBeenLastCalledWith({ kind: "point", x: 0.2, y: 0.2 });

    rerender(<Review mode="region" onCreate={onCreate} />);
    await act(async () =>
      commands.pointerSequence([
        { type: "move", selector: surface, x: 30, y: 20 },
        { type: "down" },
        { type: "up" },
        { type: "move", selector: surface, x: 270, y: 180 },
        { type: "down" },
        { type: "up" },
      ]),
    );
    expect(onCreate).toHaveBeenLastCalledWith({
      kind: "region",
      x: 0.1,
      y: 0.1,
      width: 0.8,
      height: 0.8,
    });

    await act(async () =>
      commands.pointerSequence([
        { type: "move", selector: surface, x: 290, y: 180 },
        { type: "down" },
        { type: "move", selector: surface, x: -30, y: 30, steps: 5 },
        { type: "up" },
      ]),
    );
    expect(onCreate).toHaveBeenCalledTimes(3);
    const region = onCreate.mock.lastCall?.[0];
    expect(region).toMatchObject({ kind: "region", x: 0, y: 0.15 });
    expect(region.width).toBeCloseTo(290 / 300);
    expect(region.height).toBeCloseTo(0.75);
  });

  it("starts a fresh region after switching between tools", async () => {
    const onCreate = vi.fn();
    const { rerender } = render(<Review mode="region" onCreate={onCreate} />);
    const surface = '[data-comp0="image-review-surface"]';
    const clickAt = (x: number, y: number) =>
      act(async () =>
        commands.pointerSequence([
          { type: "move", selector: surface, x, y },
          { type: "down" },
          { type: "up" },
        ]),
      );

    await clickAt(60, 40);
    rerender(<Review mode="point" onCreate={onCreate} />);
    await clickAt(150, 100);
    expect(onCreate).toHaveBeenLastCalledWith({ kind: "point", x: 0.5, y: 0.5 });

    rerender(<Review mode="region" onCreate={onCreate} />);
    await clickAt(240, 160);
    expect(onCreate).toHaveBeenCalledTimes(1);
    await clickAt(270, 180);
    expect(onCreate).toHaveBeenCalledTimes(2);
    expect(onCreate.mock.lastCall?.[0]).toMatchObject({ kind: "region", x: 0.8, y: 0.8 });
  });
});
