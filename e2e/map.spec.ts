import { expect, test } from "@playwright/test";
import { visitExample, wcagAxeFindings } from "./wcag.js";

test("map controls retain focus at limits and the places list recovers offscreen selections", async ({
  page,
}) => {
  const example = await visitExample(page, "map");
  const viewport = example.getByRole("group", { name: "Harbour map" });
  const button = (name: string) => example.getByRole("button", { name, exact: true });
  const museum = button("Maritime Museum");
  await viewport.press("Tab");
  await expect(museum).toBeFocused();
  await museum.press("Space");
  await expect(museum).toHaveAttribute("aria-pressed", "false");
  await museum.press("Enter");
  await expect(museum).toHaveAttribute("aria-pressed", "true");
  await button("Zoom in").press("Enter");
  await expect(museum).toHaveCount(0);
  const place = example
    .getByRole("list", { name: "All places" })
    .getByRole("button", { name: /Maritime Museum/ });
  await expect(place).toHaveAttribute("aria-current", "location");
  await place.click();
  await expect(museum).toHaveAttribute("aria-pressed", "true");
  await viewport.press("Home");
  await viewport.press("ArrowRight");
  await expect(button("Pan east")).toBeDisabled();
  await button("Pan west").press("Space");
  await expect(button("Pan east")).toBeEnabled();
  await button("Zoom out").press("Enter");
  await expect(button("Zoom out")).toBeDisabled();
  await expect(button("Zoom out")).toBeFocused();
  await button("Reset view").press("Enter");
  await expect(button("Reset view")).toBeDisabled();
  await expect(museum).toHaveAttribute("aria-pressed", "true");
  expect(await wcagAxeFindings(page, example)).toEqual([]);
});

test("dragging moves the markers with the map and Escape restores both", async ({ page }) => {
  const example = await visitExample(page, "map");
  const viewport = example.getByRole("group", { name: "Harbour map" });
  await viewport.scrollIntoViewIfNeeded();
  const box = (await viewport.boundingBox())!;
  const marker = viewport.getByRole("button", { name: "Maritime Museum" });
  const layer = viewport.locator("img");
  const positions = async () => [(await marker.boundingBox())!.x, (await layer.boundingBox())!.x];
  const start = await positions();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 40, y, { steps: 4 });
  await expect
    .poll(async () => (await positions()).map((n, i) => Math.round(n - start[i]!)))
    .toEqual([40, 40]);
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect.poll(positions).toEqual(start);
  await expect(marker).toHaveAttribute("aria-pressed", "true");
});
