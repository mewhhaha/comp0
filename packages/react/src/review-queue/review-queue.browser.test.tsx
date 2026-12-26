import { afterEach, expect, it } from "vitest";
import { cdp, page } from "vitest/browser";
import { expectNoAxeViolations } from "../../test/axe.js";
import { cleanupRoots, render } from "../../test/render.js";
import {
  ReviewQueue,
  ReviewQueueApprove,
  ReviewQueueItem,
  ReviewQueueReject,
  ReviewQueueTitle,
} from "./index.js";

afterEach(cleanupRoots);

const values = ["price", "terms", "typo"];

function Deck({ dir = "ltr" }: { dir?: "ltr" | "rtl" }) {
  return (
    <ReviewQueue aria-label="Changes" values={values} dir={dir} style={{ width: 300 }}>
      {values.map((value) => (
        <ReviewQueueItem key={value} value={value} swipe style={{ height: 80 }}>
          <ReviewQueueTitle>{value}</ReviewQueueTitle>
          <ReviewQueueReject>Reject</ReviewQueueReject>
          <ReviewQueueApprove>Approve</ReviewQueueApprove>
        </ReviewQueueItem>
      ))}
    </ReviewQueue>
  );
}

const item = (name: string) => page.getByRole("group", { name });

type TouchSession = { send: (method: string, params: unknown) => Promise<unknown> };

/** A real finger, so Chromium applies touch-action and pointer capture itself. */
async function touch(type: "touchStart" | "touchMove" | "touchEnd", x = 0, y = 0) {
  const frame = window.frameElement?.getBoundingClientRect();
  const scale = frame ? frame.width / window.innerWidth : 1;
  const point = { x: (frame?.left ?? 0) + x * scale, y: (frame?.top ?? 0) + y * scale };
  await (cdp() as unknown as TouchSession).send("Input.dispatchTouchEvent", {
    type,
    touchPoints: type === "touchEnd" ? [] : [point],
  });
}

async function swipe(name: string, path: readonly (readonly [number, number])[]) {
  const box = item(name).element().getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.bottom - 10;
  await touch("touchStart", x, y);
  for (const [dx, dy] of path) await touch("touchMove", x + dx, y + dy);
}

it("approves an item swiped far enough toward the end of the line", async () => {
  const { container } = render(<Deck />);
  await swipe("price", [
    [15, 0],
    [40, 2],
  ]);
  await expect.element(item("price")).toHaveAttribute("data-dragging");
  await expect.element(item("price")).not.toHaveAttribute("data-swipe");
  const box = item("price").element().getBoundingClientRect();
  await touch("touchMove", box.left + box.width / 2 + 110, box.bottom - 10);
  await expect.element(item("price")).toHaveAttribute("data-swipe", "approved");
  await touch("touchEnd");
  await expect.element(item("price")).toHaveAttribute("data-verdict", "approved");
  await expect.element(item("price")).not.toHaveAttribute("data-dragging");
  await expect.element(item("terms")).toHaveFocus();
  await expectNoAxeViolations(container, "after a swipe");
});

it("takes a short or vertical swipe back, and mirrors in right-to-left pages", async () => {
  render(<Deck dir="rtl" />);
  await swipe("price", [
    [20, 0],
    [60, 0],
  ]);
  await touch("touchEnd");
  await swipe("price", [
    [2, 20],
    [110, 30],
  ]);
  await touch("touchEnd");
  await expect.element(item("price")).not.toHaveAttribute("data-verdict");
  await swipe("price", [
    [20, 0],
    [110, 0],
  ]);
  await touch("touchEnd");
  await expect.element(item("price")).toHaveAttribute("data-verdict", "rejected");
});
