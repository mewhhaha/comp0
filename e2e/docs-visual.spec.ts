import { expect, test, type Page } from "@playwright/test";
import axe from "axe-core";
import { componentSlugs, visitExample } from "./wcag.js";

// What the docs' own styling decides and the other sweeps leave out: 1.4.11 for the edges of
// form controls, for what is selected and for focus rings in the live examples and the docs
// shell, in light and dark mode, what is selected in forced colors too, and axe's WCAG rules on the pages outside
// /components/<slug>. Runs in Chromium only.

const slugs = componentSlugs.filter(
  (slug) => !process.env.VISUAL_SLUGS || process.env.VISUAL_SLUGS.split(" ").includes(slug),
);

/** Color math and names, installed before each page's own scripts. */
function helpers() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  type Color = [number, number, number, number];
  const parse = (color: string): Color => {
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
    return [red!, green!, blue!, alpha! / 255];
  };
  const over = (top: Color, below: Color): Color => {
    const mix = (index: 0 | 1 | 2) => top[index] * top[3] + below[index] * (1 - top[3]);
    return [mix(0), mix(1), mix(2), 1];
  };
  const luminance = (color: Color) => {
    const [red, green, blue] = color.slice(0, 3).map((value) => {
      const share = value / 255;
      return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
  };
  /** What is painted behind an element's box, or undefined over an image. */
  const behind = (element: Element | null) => {
    const layers: Color[] = [];
    for (let node = element; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.backgroundImage !== "none") return undefined;
      const color = parse(style.backgroundColor);
      if (color[3] > 0) layers.push(color);
      if (color[3] === 1) break;
    }
    const dark = matchMedia("(prefers-color-scheme: dark)").matches;
    const canvasColor: Color = dark ? [18, 18, 18, 1] : [255, 255, 255, 1];
    return layers.reverse().reduce((below, layer) => over(layer, below), canvasColor);
  };
  /** The contrast of `color` with what is behind `element`; images count as enough. */
  const contrast = (color: string, element: Element | null) => {
    const below = behind(element);
    if (!below) return 21;
    const [light, dark] = [luminance(over(parse(color), below)), luminance(below)].sort(
      (one, two) => two - one,
    );
    return (light! + 0.05) / (dark! + 0.05);
  };
  const name = (element: Element) => {
    const label =
      element.getAttribute("aria-label") ||
      (element as HTMLInputElement).labels?.[0]?.textContent ||
      element.textContent ||
      "";
    const text = element.localName === "pre" ? "code" : label.replace(/\s+/g, " ").trim();
    return `${element.getAttribute("role") ?? element.localName} "${text.slice(0, 40)}"`;
  };
  /** The strongest contrast among the borders, outline, shadow rings and fill of `element`. */
  const edge = (element: Element, { ringsOnly = false } = {}) => {
    const style = getComputedStyle(element);
    // A wrapper of the same size, like a filled calendar cell, is not what surrounds the box.
    const { width, height } = element.getBoundingClientRect();
    let outside = element.parentElement;
    while (outside?.parentElement) {
      const around = outside.getBoundingClientRect();
      if (around.width > width + 1 || around.height > height + 1) break;
      outside = outside.parentElement;
    }
    const found: number[] = [];
    if (style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0) {
      const inset = parseFloat(style.outlineOffset) < 0;
      found.push(contrast(style.outlineColor, inset ? element : outside));
    }
    for (const color of style.boxShadow.match(/(?:rgba?|oklch|oklab|color|lab|lch)\([^)]*\)/g) ??
      [])
      found.push(contrast(color, outside));
    if (ringsOnly) return Math.max(0, ...found);
    for (const side of ["top", "right", "bottom", "left"]) {
      if (parseFloat(style.getPropertyValue(`border-${side}-width`)) > 0)
        found.push(contrast(style.getPropertyValue(`border-${side}-color`), outside));
    }
    found.push(contrast(style.backgroundColor, outside));
    return Math.max(0, ...found);
  };
  Object.assign(window, { docsVisual: { contrast, edge, name } });
}

type Visual = {
  contrast: (color: string, element: Element | null) => number;
  edge: (element: Element, options?: { ringsOnly?: boolean }) => number;
  name: (element: Element) => string;
};

async function settle(page: Page) {
  await page.addStyleTag({ content: "* { transition: none !important }" });
}

/** Form controls whose box is the only sign of where to click or type. */
function faintControls(root: Element) {
  const { edge, name } = (window as unknown as { docsVisual: Visual }).docsVisual;
  const selector =
    "input:not([type=hidden], [type=range], [type=file]), textarea, select, [role=checkbox], [role=radio], [role=switch], [role=spinbutton]";
  return [...root.querySelectorAll(selector)].flatMap((control) => {
    const box = control.getBoundingClientRect();
    const off = control.matches(":disabled") || control.closest("[data-disabled], [inert]");
    if (!control.checkVisibility() || off || box.width < 6 || box.height < 6) return [];
    // The edge can be the control's own, or belong to a box drawn around or beside it.
    const parent = control.parentElement!;
    const boxes = [
      control,
      parent,
      parent.parentElement!,
      ...parent.querySelectorAll("span, div, svg"),
    ];
    const best = Math.max(...boxes.slice(0, 14).map((one) => edge(one)));
    return best < 3 ? [`${name(control)}: edge ${best.toFixed(2)}:1, needs 3:1`] : [];
  });
}

/** Tabs through the page, or `within` it, and returns the stops whose focus ring is too faint. */
async function faintRings(page: Page, within: string, limit: number) {
  await page.evaluate((selector) => {
    const start = document.createElement("span");
    start.tabIndex = -1;
    document.querySelector(selector)!.prepend(start);
    start.focus();
    start.addEventListener("blur", () => start.remove());
  }, within);
  const seen: string[] = [];
  for (let stop = 0; stop < limit; stop++) {
    await page.keyboard.press("Tab");
    const found = await page.evaluate((selector) => {
      const { edge, name } = (window as unknown as { docsVisual: Visual }).docsVisual;
      const focused = document.activeElement;
      if (!focused || focused === document.body || !focused.closest(selector)) return null;
      const { opacity, outlineStyle } = getComputedStyle(focused);
      const box = focused.getBoundingClientRect();
      // Something beside a native input nobody sees (a swatch, a label) carries its ring.
      const unseen = opacity === "0" || box.width < 3 || box.height < 3;
      const parent = focused.parentElement!;
      const near = unseen ? [parent, parent.parentElement!, ...parent.children] : [focused];
      const best = Math.max(...near.map((one) => edge(one, { ringsOnly: true })));
      return { best, name: name(focused), own: !unseen && outlineStyle !== "none" };
    }, within);
    if (!found) break;
    if (found.own && found.best < 3)
      seen.push(`${found.name}: focus ring ${found.best.toFixed(2)}:1, needs 3:1`);
  }
  return [...new Set(seen)];
}

test.beforeEach(async ({ browserName, page }) => {
  test.skip(browserName !== "chromium", "colors are computed the same way in every engine");
  await page.addInitScript(helpers);
  await page.emulateMedia({ reducedMotion: "reduce" });
});

for (const slug of slugs) {
  test(`${slug}: controls and focus rings stand out`, async ({ page }) => {
    await visitExample(page, slug);
    await settle(page);
    const findings: Record<string, string[]> = {};
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      const controls = await page
        .locator(".docs-example")
        .evaluateAll(
          (examples, source) => examples.flatMap(new Function(`return ${source}`)()),
          faintControls.toString(),
        );
      findings[colorScheme] = [
        ...controls,
        ...(await faintRings(page, ".docs-example", 25)),
      ] as string[];
    }
    expect(findings).toEqual({ light: [], dark: [] });
  });
}

test("comment-to-fix: the reply that opens after a fix stands out", async ({ page }) => {
  const example = await visitExample(page, "comment-to-fix");
  await settle(page);
  await example.getByRole("button", { name: "Ask the AI to fix it" }).click();
  await expect(example.getByRole("textbox", { name: "What should change?" })).toBeVisible();
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    expect(await example.evaluate(faintControls), colorScheme).toEqual([]);
  }
});

test("upload-list: the progress bar stands out from its track", async ({ page }) => {
  const example = await visitExample(page, "upload-list");
  await settle(page);
  const fill = example.getByRole("progressbar").first().locator("> *");
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const ratio = await fill.evaluate((element) =>
      (window as unknown as { docsVisual: Visual }).docsVisual.edge(element),
    );
    expect(ratio, colorScheme).toBeGreaterThanOrEqual(3);
  }
});

const rows = [
  { slug: "tabs", role: "tab", other: "Code" },
  { slug: "event-calendar", role: "radio", other: "Day" },
  { slug: "media-compare", role: "radio", other: "Onion skin" },
] as const;
const looks = [
  { colorScheme: "light", forcedColors: "none" },
  { colorScheme: "dark", forcedColors: "none" },
  { colorScheme: "light", forcedColors: "active" },
] as const;

const inLook = (look: (typeof looks)[number]) =>
  look.forcedColors === "active" ? "forced colors" : look.colorScheme;

/** Options of a row whose look does not say whether they are selected. */
function faintSelection(options: Element[]) {
  const { edge, name } = (window as unknown as { docsVisual: Visual }).docsVisual;
  return options.flatMap((option) => {
    const selected = option.matches("[aria-selected=true], :checked");
    // A radio's look is on the label around it.
    const box = option.closest("label") ?? option;
    const best = edge(box);
    // An edge that the other options have too would not tell them apart.
    if (selected ? best >= 3 : best < 3) return [];
    const wanted = selected ? "selected, needs 3:1" : "not selected, needs less than 3:1";
    return [`${name(box)}: edge ${best.toFixed(2)}:1, ${wanted}`];
  });
}

for (const { slug, role, other } of rows) {
  test(`${slug}: the selected option stands out from the others`, async ({ page }) => {
    const example = await visitExample(page, slug);
    await settle(page);
    const options = example.getByRole(role);
    const chosen = options.and(example.locator("[aria-selected=true], :checked"));
    const findings: string[] = [];
    const check = async (when: string) => {
      await expect(chosen).toHaveCount(1);
      for (const look of looks) {
        await page.emulateMedia(look);
        for (const finding of await options.evaluateAll(faintSelection))
          findings.push(`${inLook(look)}, ${when}: ${finding}`);
      }
    };
    await check("at first");
    const next = example.getByRole(role, { name: other, exact: true });
    // By its text: a radio's input is hidden behind its label.
    await example.getByText(other, { exact: true }).click();
    await expect(chosen.and(next)).toHaveCount(1);
    await check("after a change");
    expect(findings).toEqual([]);
  });
}

// Rows with a pale fill, which a check mark shows as selected. `text` selects another row.
const marked = [
  { slug: "grid-list", title: "basic", at: 0, row: "row", text: "photos.zip" },
  { slug: "grid-list", title: "reorder", at: 1, row: "row", text: "photos.zip" },
  { slug: "grid-list", title: "files", at: 4, row: "row", text: "Figma · Updated yesterday" },
  { slug: "tree", title: "basic", at: 0, row: "treeitem", text: "index.ts" },
  { slug: "tree", title: "activity", at: 1, row: "treeitem", text: "Publish release" },
  { slug: "tree-grid", title: "basic", at: 0, row: "row", text: "README.md" },
  { slug: "autocomplete", title: "basic", at: 0, row: "option", text: "Tokyo" },
  { slug: "autocomplete", title: "recipients", at: 2, row: "option", text: "diego@example.com" },
] as const;

/** Rows whose check mark is missing, faint, or shown while they are not selected. */
function faintMarks(rows: Element[], role: string) {
  const { contrast, name } = (window as unknown as { docsVisual: Visual }).docsVisual;
  return rows.flatMap((row) => {
    // A tree item holds its children too: only its own mark counts.
    const mark = [...row.querySelectorAll("svg.invisible[aria-hidden=true]")].find(
      (icon) => icon.closest(`[role=${role}]`) === row,
    );
    if (!mark) return [`${name(row)}: no check mark`];
    const { color, visibility } = getComputedStyle(mark);
    const shown = visibility === "visible";
    if (shown !== row.matches("[data-selected]")) return [`${name(row)}: mark ${visibility}`];
    const best = contrast(color, mark);
    return shown && best < 3 ? [`${name(row)}: mark ${best.toFixed(2)}:1, needs 3:1`] : [];
  });
}

for (const { slug, title, at, row, text } of marked) {
  test(`${slug} (${title}): a check mark shows the selected row`, async ({ page }) => {
    await visitExample(page, slug);
    await settle(page);
    const example = page.locator(".docs-example").nth(at);
    const rows = example.locator(`[role=${row}]:not(thead *)`);
    await example.getByText(text).first().click();
    const chosen = rows.and(page.locator("[data-selected]"));
    await expect(chosen).toHaveCount(1);
    await expect(chosen).toContainText(text);
    const findings: string[] = [];
    for (const look of looks) {
      await page.emulateMedia(look);
      for (const finding of await rows.evaluateAll(faintMarks, row))
        findings.push(`${inLook(look)}: ${finding}`);
    }
    expect(findings).toEqual([]);
  });
}

// Examples that fill what is selected. In a range, that is its first and last day.
const filled = [
  { slug: "toggle-button", item: "button", on: "[data-selected]" },
  { slug: "toolbar", item: "button", on: "[data-selected]" },
  { slug: "pagination", item: "button", on: "[data-current]" },
  { slug: "calendar", item: "td button", on: "[data-selected]" },
  { slug: "date-picker", item: "td button", on: "[data-selected]" },
  { slug: "month-picker", item: "td button", on: "[data-selected]" },
  { slug: "week-picker", item: "td button", on: "[data-selected]" },
  { slug: "year-picker", item: "td button", on: "[data-selected]" },
  { slug: "range-calendar", item: "td", on: "[data-range-start], [data-range-end]" },
  { slug: "date-range-picker", item: "td", on: "[data-range-start], [data-range-end]" },
] as const;

/** Items whose fill does not say whether they are selected, or hides their own text. */
function faintFills(items: Element[], on: string) {
  const { contrast, edge, name } = (window as unknown as { docsVisual: Visual }).docsVisual;
  const forced = matchMedia("(forced-colors: active)").matches;
  return items.flatMap((item) => {
    const fill = contrast(getComputedStyle(item).backgroundColor, item.parentElement);
    if (item.matches(on)) {
      const text = item.querySelector("button") ?? item;
      const ink = contrast(getComputedStyle(text).color, item);
      if (fill < 3) return [`${name(item)}: selected, fill ${fill.toFixed(2)}:1, needs 3:1`];
      return ink < 4.5 ? [`${name(item)}: text ${ink.toFixed(2)}:1, needs 4.5:1`] : [];
    }
    if (fill >= 3) return [`${name(item)}: not selected, but filled`];
    // The pale fill of the days between is gone in forced colors, so an outline shows them.
    const between = item.matches("td[data-in-range]");
    return forced && between && edge(item) < 3 ? [`${name(item)}: in the range, no outline`] : [];
  });
}

for (const { slug, item, on } of filled) {
  test(`${slug}: the fill shows what is selected`, async ({ page }) => {
    await visitExample(page, slug);
    await settle(page);
    const findings: string[] = [];
    for (const example of await page.locator(".docs-example").all()) {
      const opener = example.locator("button[aria-haspopup]").first();
      const hasOpener = (await opener.count()) > 0;
      if (hasOpener) await opener.click();
      const items = example.locator(item).filter({ visible: true });
      await expect(items.first()).toBeVisible();
      const chosen = items.and(page.locator(on));
      // One picker starts empty. Picking closes it.
      if ((await chosen.count()) === 0) {
        await items.and(page.locator(":enabled")).first().click();
        await opener.click();
      }
      await expect(chosen.first()).toBeVisible();
      for (const look of looks) {
        await page.emulateMedia(look);
        for (const finding of await items.evaluateAll(faintFills, on))
          findings.push(`${inLook(look)}: ${finding}`);
      }
      if (hasOpener) await page.keyboard.press("Escape");
    }
    expect(findings).toEqual([]);
  });
}

const pages = [
  "/",
  "/components",
  "/components/tabs",
  ...["catalog", "examples", "format", "payloads", "prompt", "renderer", "safety", "server"].map(
    (page) => `/genui/${page}`,
  ),
  "/genui/styling",
  "/genui/utilities",
];

for (const path of pages) {
  test(`${path}: the docs page meets the WCAG rules and its focus rings stand out`, async ({
    page,
  }) => {
    await page.goto(path, { waitUntil: "networkidle" });
    await settle(page);
    await page.addScriptTag({ content: axe.source });
    const findings: Record<string, string[]> = {};
    const wcagRules = () =>
      page.evaluate(async () => {
        const engine = (window as unknown as { axe: typeof axe }).axe;
        const values = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
        const result = await engine.run(document, {
          runOnly: { type: "tag", values },
          // Experimental in axe, but 2.5.3 is level A.
          rules: { "label-content-name-mismatch": { enabled: true } },
        });
        return result.violations.flatMap(({ id, nodes }) =>
          nodes.map(({ target }) => `${id}: ${target.join(" ")}`),
        );
      });
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      findings[colorScheme] = [...(await wcagRules()), ...(await faintRings(page, "body", 40))];
    }
    await page.emulateMedia({ colorScheme: "light" });
    const code = page.locator("main pre[tabindex]").first();
    if ((await code.count()) > 0) {
      await code.focus();
      const ratio = await code.evaluate((element) =>
        (window as unknown as { docsVisual: Visual }).docsVisual.edge(element, { ringsOnly: true }),
      );
      if (ratio < 3) findings.light!.push(`code: focus ring ${ratio.toFixed(2)}:1, needs 3:1`);
    }
    // Tables and code only scroll sideways, and need a way in for the keyboard, on a small screen.
    await page.setViewportSize({ width: 320, height: 844 });
    findings.narrow = await wcagRules();
    expect(findings).toEqual({ light: [], dark: [], narrow: [] });
  });
}
