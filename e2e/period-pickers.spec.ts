import { expect, test } from "@playwright/test";
import { visitExample, wcagAxeFindings } from "./wcag.js";

test("the usage meter changes only when the month is committed", async ({ page }) => {
  await visitExample(page, "month-picker");
  const example = page.getByRole("region", { name: "Monthly usage" });
  const trigger = example.getByRole("button", { name: /Usage period/ });
  const meter = example.getByRole("meter", { name: "Data transfer" });
  await trigger.press("Enter");
  await page.keyboard.press("ArrowRight");
  await expect(meter).toHaveAttribute("aria-valuenow", "146");
  expect(await wcagAxeFindings(page, example)).toEqual([]);
  await page.keyboard.press("Enter");
  await expect(trigger).toBeFocused();
  await expect(meter).toHaveAttribute("aria-valuenow", "132");
  await expect(example.getByRole("status")).toHaveText("68 GB remaining");
});

test("the on-call roster follows the ISO year across week 53", async ({ page }) => {
  await visitExample(page, "week-picker");
  const example = page.getByRole("region", { name: "On-call rotation" });
  const trigger = example.getByRole("button", { name: /Support week/ });
  await expect(trigger).toContainText("W53");
  await trigger.press("Enter");
  await page.keyboard.press("ArrowDown");
  await expect(example.getByRole("button", { name: /^W01/ })).toBeFocused();
  expect(await wcagAxeFindings(page, example)).toEqual([]);
  await page.keyboard.press("Space");
  await expect(trigger).toBeFocused();
  await expect(trigger).toContainText("W01");
  await expect(example.getByRole("definition")).toHaveText(["Priya", "Aisha"]);
});

test("the report form explains missing input, submits a year and resets", async ({ page }) => {
  await visitExample(page, "year-picker");
  const example = page.getByRole("region", { name: "Annual reports" });
  const submit = example.getByRole("button", { name: "Open report" });
  const trigger = example.getByRole("button", { name: /Report year/ });
  await submit.click();
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAccessibleDescription("Choose a year to open the report.");
  expect(await wcagAxeFindings(page, example)).toEqual([]);
  await trigger.press("Enter");
  await example.getByRole("button", { name: "2025", exact: true }).click();
  await expect(example.getByRole("alert")).toHaveCount(0);
  await submit.click();
  await expect(example.getByRole("status")).toHaveText("2025 · 27 projects by 58 contributors");
  await example.getByRole("button", { name: "Reset" }).click();
  await expect(trigger).toHaveText("Choose year");
  await expect(example.getByRole("status")).toBeEmpty();
});
