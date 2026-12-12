import { readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import axe from "axe-core";

const counts = new Map<string, number>();
for (const file of readdirSync("apps/docs/src/examples/cases")) {
  if (!file.endsWith(".tsx")) continue;
  const slug = file.slice(0, file.indexOf("."));
  counts.set(slug, (counts.get(slug) ?? 0) + 1);
}

test("live examples have readable text in light and dark mode", async ({ context }) => {
  test.setTimeout(300_000);
  const pending = Array.from(counts);
  expect(pending.length).toBeGreaterThan(0);

  // Reuse a few tabs so the audit doesn't create a browser context for every route.
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      const page = await context.newPage();
      await page.emulateMedia({ reducedMotion: "reduce" });
      for (let entry = pending.pop(); entry; entry = pending.pop()) {
        const [slug, count] = entry;
        await page.goto("/components/" + slug, { waitUntil: "networkidle" });
        const previews = page.locator(".docs-example");
        await expect(previews).toHaveCount(count);
        await expect(previews.getByText("Loading example…", { exact: true })).toHaveCount(0);
        await page.addScriptTag({ content: axe.source });
        // Measure the settled colors, including in examples that animate on theme changes.
        await page.addStyleTag({ content: "* { transition: none !important }" });

        for (const colorScheme of ["light", "dark"] as const) {
          await page.emulateMedia({ colorScheme });
          const violations = await previews.evaluateAll(async (elements) => {
            const engine = (window as unknown as Window & { axe: typeof axe }).axe;
            const result = await engine.run({ include: elements }, { runOnly: ["color-contrast"] });
            return result.violations.flatMap(({ nodes }) =>
              nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
            );
          });
          expect.soft(violations, slug + " in " + colorScheme + " mode").toEqual([]);
        }
      }
      await page.close();
    }),
  );
});
