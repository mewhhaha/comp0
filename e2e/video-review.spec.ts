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
  await expect(example.getByRole("status")).toContainText("Segment from 2.00 to 2.25 s");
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

  // A second comment at the same time covers the first one's dot, so the list reaches both.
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
  expect(await wcagAxeFindings(page, example)).toEqual([]);
});
