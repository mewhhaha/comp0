import { expect, test } from "@playwright/test";
import { visitExample, wcagAxeFindings } from "./wcag.js";

test("opens a dot's comment in a bubble and takes a reply by keyboard", async ({ page }) => {
  const example = await visitExample(page, "image-review");
  const dot = example.getByRole("button", { name: "Comment by Maya" });
  const bubble = example.getByRole("dialog", { name: "Comment by Maya" });
  await expect(bubble).toBeHidden();

  await dot.press("Enter");
  await expect(bubble).toContainText("Could it sit a little higher");
  await expect(bubble.getByRole("button", { name: "Close comment" })).toBeFocused();
  expect(await wcagAxeFindings(page, example)).toEqual([]);

  await bubble.getByRole("textbox", { name: "Reply" }).fill("Done.");
  await page.keyboard.press("Enter");
  await expect(bubble).toContainText("Done.");
  await page.keyboard.press("Escape");
  await expect(bubble).toBeHidden();
  await expect(dot).toBeFocused();

  await dot.press("Enter");
  await bubble.getByRole("button", { name: "Close comment" }).press("Enter");
  await expect(bubble).toBeHidden();
  await expect(dot).toBeFocused();

  // The list under the image opens the same bubble.
  await example.getByRole("button", { name: /^Priya 10m ago/ }).press("Enter");
  await expect(example.getByRole("dialog", { name: "Comment by Priya" })).toBeVisible();
});

test("places a comment by keyboard and drops a dot left without one", async ({ page }) => {
  const example = await visitExample(page, "image-review");
  const add = example.getByRole("button", { name: "Add comment" });
  const image = example.getByRole("group", { name: "Landing page design" });
  const dots = example.locator("[data-comp0='image-review-marker']");

  await add.press("Enter");
  await image.press("Shift+ArrowRight");
  await image.press("Enter");
  await expect(example.getByRole("dialog", { name: "New comment" })).toBeVisible();
  await expect(example.getByRole("textbox", { name: "Comment" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dots).toHaveCount(3);
  await expect(add).toBeFocused();
});

test.describe("touch", () => {
  test.use({ hasTouch: true });

  test("keeps the bubble open after the tap that places its dot", async ({ page }) => {
    const example = await visitExample(page, "image-review");
    await example.getByRole("button", { name: "Add comment" }).tap();
    await example.locator("img").tap({ position: { x: 60, y: 120 } });
    const comment = example.getByRole("textbox", { name: "Comment" });
    await expect(comment).toBeFocused();
    await comment.fill("Lovely colours.");
    await comment.press("Enter");
    await expect(example.getByRole("dialog", { name: "Comment by You" })).toContainText(
      "Lovely colours.",
    );
  });
});
