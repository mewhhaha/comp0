import { expect, test } from "@playwright/test";
import { visitExample, wcagAxeFindings } from "./wcag.js";

test("a surface pin follows the model and its note restores the saved camera", async ({ page }) => {
  const example = await visitExample(page, "model-review");
  const surface = example.getByRole("group", { name: "Lighthouse model" });
  const canvas = surface.locator("canvas");
  const button = (name: string) => example.getByRole("button", { name, exact: true });
  const pin = button("You on Lighthouse");

  await button("Add pin").press("Enter");
  await expect(surface).toBeFocused();
  await surface.press("ArrowLeft");
  await surface.press("Enter");
  const draft = example.getByRole("textbox", { name: "Note on Lighthouse" });
  await expect(draft).toBeFocused();
  await draft.fill("Check the paint here");
  await draft.press("Enter");
  await expect(pin).toBeVisible();
  const saved = await pin.boundingBox();
  await surface.press("ArrowRight");
  await expect.poll(async () => (await pin.boundingBox())?.x).not.toBe(saved?.x);
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  if (!box) throw new Error("Missing model canvas");
  await page.mouse.move(box.x + 10, box.y + 30);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 10, box.y + 30, { steps: 5 });
  await page.mouse.up();
  await expect(pin).toBeHidden();
  const note = example.getByRole("button", { name: /Check the paint here/ });
  await note.press("Enter");
  await expect(note).toHaveAttribute("aria-pressed", "true");
  await expect(pin).toBeVisible();
  expect((await pin.boundingBox())?.x).toBeCloseTo(saved!.x);
  expect(await wcagAxeFindings(page, example)).toEqual([]);

  await button("Add pin").click();
  await canvas.click({ position: { x: 10, y: 10 } });
  await expect(example.getByText("Choose a spot on the island or the water.")).toBeVisible();
  await surface.press("Escape");
  await expect(button("Add pin")).toBeFocused();
});
