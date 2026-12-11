import { expect, test, type Page } from "@playwright/test";
import { recordRenderFrames, type RenderFrame } from "./render-frames.js";
import { collectPageErrors } from "./text-presentation.js";

const outline = 'nav[aria-label="On this Button page"]';
const deepLink = "/components/button#keyboard";

function currentLinks(frame: RenderFrame) {
  return frame.elements
    .filter(({ attributes }) => attributes["aria-current"] === "location")
    .map(({ attributes }) => attributes.href);
}

function highlightedLinks(frame: RenderFrame) {
  return frame.elements
    .filter(({ style }) => style["text-decoration-line"] === "underline")
    .map(({ attributes }) => attributes.href);
}

async function holdScripts(page: Page) {
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/*.js", async (route) => {
    await gate;
    await route.continue();
  });
  return release;
}

test("the recorder sees a one-frame placeholder between identical end states", async ({ page }) => {
  const frames = await recordRenderFrames(page, { selector: "button" });
  await page.route("**/render-frame-fixture", (route) =>
    route.fulfill({ contentType: "text/html", body: "<button>Medium</button>" }),
  );
  await page.goto("/render-frame-fixture");
  await expect.poll(async () => (await frames()).at(-1)?.elements[0]?.text).toBe("Medium");

  const button = page.getByRole("button", { name: "Medium" });
  await button.evaluate(
    (element) =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          element.textContent = "Choose size";
          requestAnimationFrame(() => {
            element.textContent = "Medium";
            requestAnimationFrame(() => resolve());
          });
        });
      }),
  );

  await expect(button).toHaveText("Medium");
  const values = (await frames()).flatMap(({ elements }) => elements.map(({ text }) => text));
  expect(values.filter((value) => value === "Choose size")).toEqual(["Choose size"]);
});

for (const holdHydration of [false, true]) {
  test(`the outline keeps the fragment current ${holdHydration ? "from server HTML through hydration" : "on a cold load"}`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const frames = await recordRenderFrames(page, {
      selector: `${outline} a`,
      attributes: ["aria-current", "href"],
      style: ["text-decoration-line"],
    });
    const release = holdHydration ? await holdScripts(page) : undefined;
    const errors = collectPageErrors(page);
    const nav = page.locator(outline);
    const keyboard = nav.getByRole("link", { name: "Keyboard" });
    try {
      await page.goto(deepLink, { waitUntil: "commit" });
      if (release) {
        await expect(keyboard).toHaveCSS("text-decoration-line", "underline");
        await expect(nav.locator("[aria-current]")).toHaveCount(0);
        await expect
          .poll(async () =>
            (await frames()).some((frame) => highlightedLinks(frame).includes("#keyboard")),
          )
          .toBe(true);
        release();
      }

      await expect(keyboard).toHaveAttribute("aria-current", "location");
      // The next animation frame records the state after the document has finished loading.
      await page.waitForLoadState("load");
      await expect
        .poll(() =>
          page.locator("#keyboard").evaluate((element) => element.getBoundingClientRect().top),
        )
        .toBeLessThan(275);
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
      const recorded = await frames();
      const firstHighlight = recorded.findIndex((frame) => highlightedLinks(frame).length > 0);
      expect(firstHighlight).toBeGreaterThanOrEqual(0);
      const invalid = recorded.filter((frame, index) => {
        const current = currentLinks(frame);
        return (
          current.some((href) => href !== "#keyboard") ||
          (index >= firstHighlight && highlightedLinks(frame).join() !== "#keyboard")
        );
      });
      expect(invalid.slice(0, 3), "unexpected visible outline frames").toEqual([]);

      const next = holdHydration ? "#example" : "#api";
      await page
        .locator(next)
        .evaluate((element) => element.scrollIntoView({ behavior: "instant" }));
      await expect(nav.locator("[aria-current]")).toHaveAttribute("href", next);
      expect(errors).toEqual([]);
    } catch (error) {
      await testInfo.attach("outline frames", {
        body: JSON.stringify(await frames()),
        contentType: "application/json",
      });
      throw error;
    } finally {
      release?.();
    }
  });
}

test("the outline lets go of a section too short to reach the top", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 2600 });
  await page.goto("/components/button#api");
  const nav = page.locator(outline);
  const api = page.locator("#api");
  await expect(nav.locator("[aria-current]")).toHaveAttribute("href", "#api");
  // The page ends before the heading can reach the top, where a fragment link lands it.
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  expect(await api.evaluate((element) => element.getBoundingClientRect().top)).toBeGreaterThan(400);

  await page.locator("#example").evaluate((element) => {
    element.scrollIntoView({ behavior: "instant" });
  });
  await expect(nav.locator("[aria-current]")).toHaveAttribute("href", "#example");
});
