import { expect, test } from "@playwright/test";
import { visitExample, wcagAxeFindings } from "./wcag.js";

test("goes deeper and back with the keyboard, and returns to the same place", async ({ page }) => {
  const example = await visitExample(page, "view-stack");
  const root = example.locator("[data-comp0='view-stack']");
  const settings = root.locator("[data-comp0='view-stack-view']").first();
  const privacy = root.getByRole("button", { name: "Privacy" });

  // Short enough that the list scrolls.
  await root.evaluate((element) => {
    element.style.height = "110px";
  });
  await privacy.focus();
  const before = await settings.evaluate((element) => element.scrollTop);
  expect(before).toBeGreaterThan(0);

  await page.keyboard.press("Enter");
  await expect(root.getByRole("heading", { name: "Privacy" })).toBeFocused();
  await expect(settings).toBeHidden();
  expect(await root.evaluate((element) => element.scrollLeft)).toBe(0);
  expect(await wcagAxeFindings(page, example)).toEqual([]);

  await root.getByRole("button", { name: "Back to Settings" }).press("Enter");
  await expect(privacy).toBeFocused();
  await expect.poll(() => settings.evaluate((element) => element.scrollTop)).toBe(before);
});

test("does not slide when the reader asks for less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const example = await visitExample(page, "view-stack");
  await example.getByRole("button", { name: "Account" }).click();
  await expect(example.getByRole("heading", { name: "Account" })).toBeFocused();
  const running = await example.evaluate(
    (element) => element.getAnimations({ subtree: true }).length,
  );
  expect(running).toBe(0);
});
