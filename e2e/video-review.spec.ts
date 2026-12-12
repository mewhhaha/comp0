import { expect, test } from "@playwright/test";
import { visitExample, wcagAxeFindings } from "./wcag.js";

test("captures video timestamps and returns to a saved comment by keyboard", async ({ page }) => {
  const example = await visitExample(page, "video-review");
  const media = example.locator("video");
  const scrubber = example.getByRole("slider", { name: "Video position" });
  await expect(scrubber).toBeEnabled();
  await scrubber.press("Home");
  await scrubber.press("ArrowRight");
  await expect(scrubber).toHaveValue("0.25");
  await media.evaluate((element) => (element as HTMLVideoElement).play());

  const capture = example.getByRole("button", { name: "This frame" });
  await capture.press("Enter");
  await expect(media).toHaveJSProperty("paused", true);
  await expect(example.getByRole("status")).toContainText("Frame at");
  await expect(capture).toBeFocused();

  const frame = example.getByRole("button", { name: /^The gulls are lovely/ });
  const bubble = example.getByRole("dialog", { name: "Comment by Maya" });
  await frame.press("Space");
  await expect(frame).toHaveAttribute("aria-expanded", "true");
  await expect(bubble).toContainText("The gulls are lovely.");
  await expect(scrubber).toHaveValue("2");
  expect(await wcagAxeFindings(page, example)).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(bubble).toBeHidden();
  await expect(frame).toBeFocused();
  await frame.press("Enter");
  await bubble.getByRole("button", { name: "Close comment" }).press("Enter");
  await expect(bubble).toBeHidden();
  await expect(frame).toBeFocused();

  await example.getByRole("button", { name: "Set start" }).press("Enter");
  await scrubber.press("ArrowRight");
  await expect(scrubber).toHaveValue("2.25");
  await example.getByRole("button", { name: "Set end" }).press("Enter");
  await expect(example.getByRole("status")).toContainText("Span from 2.00 to 2.25 s");
  const marker = example.locator("[data-comp0='video-review-preview']");
  await expect(marker).toHaveAttribute("data-kind", "segment");
  const range = await marker.evaluate((element) => {
    const style = getComputedStyle(element);
    return [
      Number.parseFloat(style.getPropertyValue("--comp0-video-review-start")),
      Number.parseFloat(style.getPropertyValue("--comp0-video-review-end")),
    ];
  });
  expect(range[0]).toBeCloseTo((2 / 12) * 100);
  expect(range[1]).toBeCloseTo((2.25 / 12) * 100);
  const comment = example.getByRole("textbox", { name: "Comment" });
  await comment.fill("Pause on this transition.");
  await comment.press("Enter");

  const saved = example.getByRole("button", { name: "Pause on this transition." });
  await expect(saved).toHaveAccessibleDescription("Segment from 0:02.00 to 0:02.25");
  await scrubber.press("Home");
  await saved.press("Enter");
  await expect(saved).toHaveAttribute("aria-expanded", "true");
  await expect(example.getByRole("dialog", { name: "Comment by You" })).toBeVisible();
  await expect(scrubber).toHaveValue("2");
  await expect(media).toHaveJSProperty("paused", true);

  // A second comment at the same time shares the first marker's position, so the list reaches both.
  await page.keyboard.press("Escape");
  await comment.fill("And slow it down.");
  await comment.press("Enter");
  const bubbles = example.getByRole("dialog", { name: "Comment by You" });
  const listed = example
    .getByRole("list", { name: "Comments" })
    .getByRole("button", { name: /^You/ });
  await listed.nth(0).click();
  await expect(bubbles).toContainText("Pause on this transition.");
  await listed.nth(1).click();
  await expect(bubbles).toContainText("And slow it down.");
  expect(await wcagAxeFindings(page, example)).toEqual([]);
});

test("serves the clip in parts, which Safari needs to seek", async ({ request }) => {
  const url = "/media/video-review-demo.webm";
  const part = await request.get(url, { headers: { range: "bytes=1000-1999" } });
  expect(part.status()).toBe(206);
  expect(part.headers()["content-range"]).toMatch(/^bytes 1000-1999\/\d+$/);
  expect(await part.body()).toHaveLength(1000);
  const whole = await request.get("/video-review-demo.webm");
  expect((await part.body()).equals((await whole.body()).subarray(1000, 2000))).toBe(true);
  expect((await request.get("/media/favicon.svg")).status()).toBe(404);
});

test("drags a span on the timeline and comments on it", async ({ page }) => {
  const example = await visitExample(page, "video-review");
  const media = example.locator("video");
  const scrubber = example.getByRole("slider", { name: "Video position" });
  const start = example.getByRole("slider", { name: "Comment start" });
  const end = example.getByRole("slider", { name: "Comment end" });
  const status = example.getByRole("status");
  await expect(scrubber).toBeEnabled();
  await scrubber.scrollIntoViewIfNeeded();
  const strip = (await scrubber.boundingBox())!;

  /** Drags a handle to a fraction of the timeline. */
  async function drag(handle: typeof start, fraction: number) {
    const box = (await handle.boundingBox())!;
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width / 2, y);
    await page.mouse.down();
    await page.mouse.move(strip.x + strip.width * fraction, y, { steps: 8 });
    await page.mouse.up();
  }

  await expect(status).toHaveText("Span from 7.00 to 10.00 s");
  await drag(end, 0.75);
  await expect(status).toHaveText("Span from 7.00 to 9.00 s");
  await expect(media).toHaveJSProperty("currentTime", 9);
  await drag(start, 0.25);
  await expect(status).toHaveText("Span from 3.00 to 9.00 s");
  await expect(media).toHaveJSProperty("currentTime", 3);

  // The handles work by keyboard, and watching the span does not change it.
  await end.press("ArrowLeft");
  await expect(status).toHaveText("Span from 3.00 to 8.75 s");
  await expect(media).toHaveJSProperty("currentTime", 8.75);
  await scrubber.press("Home");
  await expect(status).toHaveText("Span from 3.00 to 8.75 s");
  expect(await wcagAxeFindings(page, example)).toEqual([]);

  // "Set end" moves the same span the handles do.
  await scrubber.press("End");
  await example.getByRole("button", { name: "Set end" }).press("Enter");
  await expect(status).toHaveText("Span from 3.00 to 12.00 s");
  await expect(end).toHaveAttribute("aria-valuetext", "12.00 seconds");

  await example.getByRole("textbox", { name: "Comment" }).fill("Lovely light.");
  await example.getByRole("button", { name: "Add comment" }).click();
  await expect(example.getByRole("button", { name: "Lovely light." })).toHaveAccessibleDescription(
    "Segment from 0:03.00 to 0:12.00",
  );
  // The handles stay put, ready to adjust for the next comment.
  await expect(status).toHaveText("Span from 3.00 to 12.00 s");

  // "This frame" brings them together, and either one drags back out into a span.
  await scrubber.press("Home");
  await example.getByRole("button", { name: "This frame" }).press("Enter");
  await expect(status).toHaveText("Frame at 0.00 s");
  await drag(end, 0.5);
  await expect(status).toHaveText("Span from 0.00 to 6.00 s");
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test("drags a span with a finger", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium can dispatch touch drags");
    const example = await visitExample(page, "video-review");
    const scrubber = example.getByRole("slider", { name: "Video position" });
    await expect(scrubber).toBeEnabled();
    const handle = example.getByRole("slider", { name: "Comment end" });
    await handle.scrollIntoViewIfNeeded();
    const box = (await handle.boundingBox())!;
    const strip = (await scrubber.boundingBox())!;
    const y = box.y + box.height / 2;
    const touch = await page.context().newCDPSession(page);
    const send = (type: "touchStart" | "touchMove" | "touchEnd", x?: number) =>
      touch.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: x === undefined ? [] : [{ x, y }],
      });
    const from = box.x + box.width / 2;
    const to = strip.x + strip.width * (11 / 12);
    await send("touchStart", from);
    for (let step = 1; step <= 8; step++) await send("touchMove", from + ((to - from) * step) / 8);
    await send("touchEnd");
    await expect(example.getByRole("status")).toHaveText("Span from 7.00 to 11.00 s");
  });
});
