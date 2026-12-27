import { act, useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { expectNoAxeViolations } from "../../test/axe.js";
import { cleanupRoots, render } from "../../test/render.js";
import {
  reviewCoverage,
  ReviewCoverage,
  ReviewCoverageJump,
  ReviewCoverageMedia,
  ReviewCoverageNext,
  ReviewCoverageSection,
  type ReviewCoverageValue,
} from "./index.js";

afterEach(cleanupRoots);

const dwell = 300;

function Page({ price = "1", onChange }: PageProps) {
  const [value, setValue] = useState<ReviewCoverageValue>({});
  return (
    <ReviewCoverage
      revisions={{ intro: "1", price }}
      machineChecked={["price"]}
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    >
      <ReviewCoverageJump value="intro">Introduction</ReviewCoverageJump>
      <ReviewCoverageJump value="price">Price</ReviewCoverageJump>
      <ReviewCoverageNext>Next unseen</ReviewCoverageNext>
      <div data-testid="scroller" tabIndex={-1} style={{ height: 200, overflow: "auto" }}>
        <ReviewCoverageSection
          value="intro"
          aria-label="Introduction"
          dwell={dwell}
          style={{ height: 200 }}
        />
        <ReviewCoverageSection
          value="price"
          aria-label="Price"
          dwell={dwell}
          style={{ height: 800 }}
        />
      </div>
    </ReviewCoverage>
  );
}
type PageProps = { price?: string; onChange?: (value: ReviewCoverageValue) => void };

const section = (name: string) => page.getByRole("region", { name });
const scrollTo = (top: number) =>
  act(async () => {
    page.getByTestId("scroller").element().scrollTo({ top, behavior: "instant" });
  });

it("counts the stretches that stay on screen, inside a scrolling box", async () => {
  const onChange = vi.fn();
  const { container } = render(<Page onChange={onChange} />);
  await expect.element(section("Introduction")).toHaveAttribute("data-coverage", "seen");
  await expect.element(section("Price")).toHaveAttribute("data-coverage", "unseen");
  await expect.element(section("Price")).toHaveAttribute("data-machine-checked");

  await scrollTo(400);
  await expect.element(section("Price")).toHaveAttribute("data-coverage", "partial");
  expect(onChange.mock.lastCall![0]).toMatchObject({
    price: { revision: "1", seen: [[0.25, 0.5]] },
  });
  await expectNoAxeViolations(container, "partly seen");
});

it("does not count what only scrolls past", async () => {
  render(<Page />);
  for (let top = 0; top <= 800; top += 200) await scrollTo(top);
  await vi.waitFor(() =>
    expect(section("Price").element().getAttribute("data-coverage")).toBe("partial"),
  );
  const style = section("Price").element().getAttribute("style");
  expect(style).toContain("--comp0-review-coverage: 0.25");
});

it("asks for a changed part again and leaves the others", async () => {
  const onChange = vi.fn();
  const { rerender } = render(<Page onChange={onChange} />);
  await expect.element(section("Introduction")).toHaveAttribute("data-coverage", "seen");
  await scrollTo(400);
  await expect.element(section("Price")).toHaveAttribute("data-coverage", "partial");
  await scrollTo(0);
  rerender(<Page price="2" onChange={onChange} />);
  await expect.element(section("Price")).toHaveAttribute("data-coverage", "changed");
  await expect.element(section("Introduction")).toHaveAttribute("data-coverage", "seen");
  const total = reviewCoverage(onChange.mock.lastCall![0], { intro: "1", price: "2" });
  expect(total.fraction).toBe(0.5);
});

it("goes to the first place that was not seen", async () => {
  render(<Page />);
  await expect.element(section("Introduction")).toHaveAttribute("data-coverage", "seen");
  await userEvent.click(page.getByRole("button", { name: "Next unseen" }));
  await expect.element(section("Price")).toHaveFocus();
  expect(page.getByTestId("scroller").element().scrollTop).toBe(200);
  await expect.element(section("Price")).toHaveAttribute("data-coverage", "partial");

  await userEvent.click(page.getByRole("button", { name: "Price" }));
  expect(page.getByTestId("scroller").element().scrollTop).toBe(400);
});

it("keeps focus on the Next button when the last part is seen", async () => {
  const onClick = vi.fn();
  render(
    <ReviewCoverage revisions={{ note: "1" }}>
      <ReviewCoverageNext onClick={onClick}>Next unseen</ReviewCoverageNext>
      <ReviewCoverageSection value="note" aria-label="Note" dwell={dwell} style={{ height: 50 }} />
      <button type="button">After</button>
    </ReviewCoverage>,
  );
  const next = page.getByRole("button", { name: "Next unseen" });
  act(() => next.element().focus());
  await expect.element(section("Note")).toHaveAttribute("data-coverage", "seen");
  await expect.element(next).toHaveFocus();
  await expect.element(next).toHaveAttribute("aria-disabled", "true");
  await userEvent.keyboard("{Enter}");
  expect(onClick).not.toHaveBeenCalled();
  await expect.element(next).toHaveFocus();

  await userEvent.keyboard("{Tab}");
  await expect.element(page.getByRole("button", { name: "After" })).toHaveFocus();
  expect((next.element() as HTMLButtonElement).disabled).toBe(true);
});

it("keeps the disabled state the app gives the Next button", async () => {
  render(
    <ReviewCoverage revisions={{ note: "1" }}>
      <ReviewCoverageNext aria-disabled="true" data-disabled="">
        Next unseen
      </ReviewCoverageNext>
    </ReviewCoverage>,
  );
  const next = page.getByRole("button", { name: "Next unseen" });
  await expect.element(next).toHaveAttribute("aria-disabled", "true");
  await expect.element(next).toHaveAttribute("data-disabled");
});

it("disables the Next button when the app's onFocus sends focus elsewhere", async () => {
  render(
    <ReviewCoverage revisions={{ note: "1" }}>
      <ReviewCoverageNext onFocus={() => page.getByRole("textbox").element().focus()}>
        Next unseen
      </ReviewCoverageNext>
      <input aria-label="Search" />
      <ReviewCoverageSection value="note" aria-label="Note" dwell={dwell} style={{ height: 50 }} />
    </ReviewCoverage>,
  );
  const next = page.getByRole("button", { name: "Next unseen" });
  act(() => next.element().focus());
  await expect.element(section("Note")).toHaveAttribute("data-coverage", "seen");
  // Not only aria-disabled, which is for a button that still has focus.
  await expect.poll(() => (next.element() as HTMLButtonElement).disabled).toBe(true);
});

/** A second of silence. */
function silence() {
  const samples = 8000;
  const view = new DataView(new ArrayBuffer(44 + samples));
  const text = (at: number, value: string) =>
    [...value].forEach((letter, index) => view.setUint8(at + index, letter.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + samples, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, samples, true);
  view.setUint32(28, samples, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  text(36, "data");
  view.setUint32(40, samples, true);
  new Uint8Array(view.buffer).fill(128, 44);
  return URL.createObjectURL(new Blob([view.buffer], { type: "audio/wav" }));
}

it("counts what was played, not what was skipped", async () => {
  const onChange = vi.fn();
  render(
    <ReviewCoverage revisions={{ clip: "1" }} onChange={onChange}>
      <ReviewCoverageMedia as="audio" value="clip" src={silence()} data-testid="clip" muted />
      <ReviewCoverageNext>Next unseen</ReviewCoverageNext>
    </ReviewCoverage>,
  );
  const clip = page.getByTestId("clip").element() as HTMLAudioElement;
  await vi.waitFor(() => expect(clip.duration).toBeCloseTo(1));
  await act(async () => {
    clip.currentTime = 0.7;
    await new Promise((resolve) => clip.addEventListener("seeked", resolve, { once: true }));
    await clip.play();
  });
  await vi.waitFor(() => expect(clip.ended).toBe(true));
  await expect.element(page.getByTestId("clip")).toHaveAttribute("data-coverage", "partial");
  const [from, to] = onChange.mock.lastCall![0].clip.seen[0];
  expect(from).toBeCloseTo(0.7, 1);
  expect(to).toBeCloseTo(1, 1);

  await userEvent.click(page.getByRole("button", { name: "Next unseen" }));
  await vi.waitFor(() => expect(clip.currentTime).toBe(0));
  await act(() => clip.play());
  await expect.element(page.getByTestId("clip")).toHaveAttribute("data-coverage", "seen");
  await expect.element(page.getByRole("button", { name: "Next unseen" })).toBeDisabled();
});

it("counts a recording that started playing before hydration", async () => {
  const ui = (
    <ReviewCoverage revisions={{ clip: "1" }}>
      <ReviewCoverageMedia as="audio" value="clip" src={silence()} data-testid="early" muted />
    </ReviewCoverage>
  );
  const container = document.createElement("div");
  document.body.append(container);
  container.innerHTML = renderToString(ui);
  const clip = container.querySelector("audio")!;
  clip.muted = true;
  await clip.play();
  const root = await act(async () => hydrateRoot(container, ui));
  await vi.waitFor(() => expect(clip.ended).toBe(true), 5000);
  await expect.element(page.getByTestId("early")).toHaveAttribute("data-coverage", "partial");
  act(() => root.unmount());
  container.remove();
});
