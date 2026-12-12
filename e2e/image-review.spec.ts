import { expect, test } from "@playwright/test";
import { visitExample, wcagAxeFindings } from "./wcag.js";

test("opens a marker's comment in a bubble and takes a reply by keyboard", async ({ page }) => {
  const example = await visitExample(page, "image-review");
  const marker = example.getByRole("button", { name: "Comment by Maya" });
  const bubble = example.getByRole("dialog", { name: "Comment by Maya" });
  await expect(bubble).toBeHidden();

  await marker.press("Enter");
  await expect(bubble).toContainText("Could it sit a little higher");
  await expect(bubble.getByRole("button", { name: "Close comment" })).toBeFocused();
  expect(await wcagAxeFindings(page, example)).toEqual([]);

  await bubble.getByRole("textbox", { name: "Reply" }).fill("Done.");
  await page.keyboard.press("Enter");
  await expect(bubble).toContainText("Done.");
  await page.keyboard.press("Escape");
  await expect(bubble).toBeHidden();
  await expect(marker).toBeFocused();

  await marker.press("Enter");
  await bubble.getByRole("button", { name: "Close comment" }).press("Enter");
  await expect(bubble).toBeHidden();
  await expect(marker).toBeFocused();

  // The list under the image opens the same bubble.
  await example.getByRole("button", { name: /^Priya 10m ago/ }).press("Enter");
  await expect(example.getByRole("dialog", { name: "Comment by Priya" })).toBeVisible();
});

test("places a comment by keyboard and drops a marker left without one", async ({ page }) => {
  const example = await visitExample(page, "image-review");
  const add = example.getByRole("button", { name: "Add comment" });
  const image = example.getByRole("group", { name: "Landing page design" });
  const markers = example.locator("[data-comp0='image-review-marker']");

  await add.press("Enter");
  await image.press("Shift+ArrowRight");
  await image.press("Enter");
  await expect(example.getByRole("dialog", { name: "New comment" })).toBeVisible();
  await expect(example.getByRole("textbox", { name: "Comment" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(markers).toHaveCount(3);
  await expect(add).toBeFocused();
});

test.describe("touch", () => {
  test.use({ hasTouch: true });

  test("keeps the bubble open after the tap that places its marker", async ({ page }) => {
    const example = await visitExample(page, "image-review");
    await example.getByRole("button", { name: "Add comment" }).tap();
    await example
      .getByRole("img", { name: /Landing page for Harbour Lights/ })
      .tap({ position: { x: 60, y: 120 } });
    const comment = example.getByRole("textbox", { name: "Comment" });
    await expect(comment).toBeFocused();
    await comment.fill("Lovely colours.");
    await comment.press("Enter");
    await expect(example.getByRole("dialog", { name: "Comment by You" })).toContainText(
      "Lovely colours.",
    );
  });
});
