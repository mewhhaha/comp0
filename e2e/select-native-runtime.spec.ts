import { expect, test } from "@playwright/test";
import { wcagAxeFindings } from "./wcag.js";

test("the native select example validates and saves a keyboard selection", async ({ page }) => {
  await page.goto("/components/select");
  const select = page.getByRole("combobox", { name: "Delivery speed", exact: true });
  const form = page.locator("form").filter({ has: select });
  const save = form.getByRole("button", { name: "Save delivery" });
  const result = form.getByRole("status");
  const selectedContent = select.locator("selectedcontent");

  await expect(select).toHaveAttribute("name", "delivery");
  await expect(select).toHaveValue("");
  const enhanced = await select.evaluate(
    () =>
      CSS.supports("appearance", "base-select") &&
      CSS.supports("selector(::picker(select))") &&
      "HTMLSelectedContentElement" in window,
  );
  if (enhanced) {
    await expect(selectedContent).toHaveText("Choose delivery");
    await expect(select).toHaveCSS("appearance", "base-select");
  } else {
    await expect(selectedContent).toHaveCount(0);
    await expect(select).toHaveCSS("appearance", "auto");
  }

  await form.evaluate((element: HTMLFormElement) => {
    element.addEventListener("submit", () => {
      element.dataset.nativeSubmit = "true";
    });
  });
  await save.click();
  expect(await select.evaluate((element: HTMLSelectElement) => element.validity.valueMissing)).toBe(
    true,
  );
  await expect(form).not.toHaveAttribute("data-native-submit");
  await expect(result).toBeEmpty();

  await select.focus();
  if (enhanced) {
    await page.keyboard.press("Enter");
    await expect(select.and(page.locator("select:open"))).toHaveCount(1);
    expect(await wcagAxeFindings(page, form)).toEqual([]);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(selectedContent).toHaveText("Standard");
  } else {
    await page.keyboard.press("ArrowDown");
  }

  await expect(select).toHaveValue("standard");
  await page.keyboard.press("Tab");
  await expect(save).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(form).toHaveAttribute("data-native-submit", "true");
  await expect(result).toHaveText("Saved: standard");
});
