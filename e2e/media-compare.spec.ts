import { expect, test, type Locator, type Page } from "@playwright/test";
import { visitExample, wcagAxeFindings } from "./wcag.js";

/** Drags across a comparison, from one fraction of its width to another. */
async function dragAcross(page: Page, surface: Locator, from: number, to: number, height = 0.3) {
  await surface.scrollIntoViewIfNeeded();
  const box = (await surface.boundingBox())!;
  const y = box.y + box.height * height;
  await page.mouse.move(box.x + box.width * from, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * to, y, { steps: 8 });
  await page.mouse.up();
}

/** The comparison with the given handle, or its accessible parts, anywhere on the page. */
function comparison(page: Page, handle: string) {
  return page
    .locator("[data-comp0='media-compare']")
    .filter({ has: page.locator(`[data-comp0='media-compare-handle'][aria-label='${handle}']`) });
}

test("slides between two pictures and changes how they are compared", async ({ page }) => {
  const example = await visitExample(page, "media-compare");
  const root = example.locator("[data-comp0='media-compare']");
  const handle = root.getByRole("slider", { name: "Compare draft and final" });
  await dragAcross(page, root.locator("[data-comp0='media-compare-surface']"), 0.8, 0.25);
  await expect(handle).toHaveAttribute("aria-valuetext", "25% before, 75% after");
  await handle.press("End");
  await expect(handle).toHaveAttribute("aria-valuenow", "100");

  for (const mode of ["Onion skin", "Side by side", "Difference", "Switch"]) {
    await root.getByRole("radio", { name: mode }).check({ force: true });
    expect(await wcagAxeFindings(page, example), mode).toEqual([]);
  }
  await expect(root.getByRole("img", { name: /^Draft/ })).toBeHidden();
  await root.getByRole("button", { name: "Show final" }).click();
  await expect(root.getByRole("img", { name: /^Draft/ })).toBeVisible();
  await expect(root.getByRole("img", { name: /^Final/ })).toBeHidden();
});

test("plays two mixes together and changes version at the handle", async ({ page }) => {
  await visitExample(page, "media-compare");
  const root = comparison(page, "Compare rough mix and master");
  const position = root.getByRole("slider", { name: "Position in Tidepool" });
  await expect(position).toBeEnabled();
  const levels = () =>
    root
      .locator("audio")
      .evaluateAll((players) => players.map((player) => (player as HTMLAudioElement).volume));
  await expect.poll(levels).toEqual([1, 0]);
  await position.fill("15");
  await expect.poll(levels).toEqual([0, 1]);

  await root.getByRole("button", { name: "Play both versions" }).click();
  await expect(root.getByRole("button", { name: "Pause both versions" })).toBeVisible();
  const times = () =>
    root
      .locator("audio")
      .evaluateAll((players) => players.map((player) => (player as HTMLAudioElement).currentTime));
  await expect.poll(async () => Math.min(...(await times()))).toBeGreaterThan(15.5);
  await root.getByRole("button", { name: "Pause both versions" }).click();
  await expect
    .poll(async () => {
      const [first, second] = await times();
      return Math.abs(first! - second!);
    })
    .toBeLessThan(0.05);
});

test("turns both models with one drag and leaves the handle where it is", async ({ page }) => {
  await visitExample(page, "media-compare");
  const root = comparison(page, "Compare first and second model");
  const handle = root.getByRole("slider");
  const pixels = () =>
    root
      .locator("canvas")
      .evaluateAll((all) => all.map((canvas) => (canvas as HTMLCanvasElement).toDataURL()));
  await root.scrollIntoViewIfNeeded();
  const before = await pixels();
  const surface = root.locator("[data-comp0='media-compare-surface']");
  await dragAcross(page, surface, 0.8, 0.6);
  await expect(handle).toHaveAttribute("aria-valuenow", "50");
  const after = await pixels();
  expect(after[0]).not.toBe(before[0]);
  expect(after[1]).not.toBe(before[1]);

  await dragAcross(page, surface, 0.5, 0.7, 0.5);
  await expect(handle).toHaveAttribute("aria-valuenow", "70");
});

test("serves recordings in parts, which seeking needs", async ({ request }) => {
  const part = await request.get("/media/audio/tidepool.mp3", {
    headers: { range: "bytes=1000-1999" },
  });
  expect(part.status()).toBe(206);
  expect(await part.body()).toHaveLength(1000);
});
