import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { JSDOM } from "jsdom";

// Keep normal builds offline. This extra check compares passing scenarios
// with the live index, then flags guidance changes for human review.
const base = "https://www.w3.org/WAI/ARIA/apg/patterns/";
const baseline = new URL("./apg-guidance.json", import.meta.url);

async function load(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return JSDOM.fragment(await response.text());
}

const report = JSON.parse(await readFile(".vitest/apg.json", "utf8"));
const covered = new Set();
for (const suite of report.testResults) {
  for (const test of suite.assertionResults) {
    if (test.status !== "passed") throw new Error(`Incomplete APG scenario: ${test.title}`);
    covered.add(test.title.split(" · ")[0]);
  }
}
const index = await load(base);
const patterns = new Set();
for (const link of index.querySelectorAll("#patterns .pattern a[href]")) {
  const url = new URL(link.getAttribute("href"), base);
  if (!url.href.startsWith(base)) throw new Error(`Unexpected pattern URL: ${url.href}`);
  patterns.add(url.href.slice(base.length).replace(/\/$/, ""));
}
if (!patterns.size) throw new Error("Cannot read the APG pattern index");
const missing = patterns.difference(covered);
const extra = covered.difference(patterns);
if (missing.size || extra.size) {
  throw new Error(
    `Missing APG scenarios: ${[...missing].join(", ")}. Unrecognized patterns: ${[...extra].join(", ")}.`,
  );
}

const fingerprints = {};
for (const pattern of [...patterns].sort()) {
  const url = `${base}${pattern}/`;
  const page = await load(url);
  // Grid separates data and layout examples and has shared navigation rules.
  const keyboard =
    pattern === "grid" ? ["dataGrid", "layoutGrid", "gridNav"] : ["keyboard_interaction"];
  const sections = [...keyboard, "roles_states_properties"].map((id) => {
    const section = page.getElementById(id);
    if (!section) throw new Error(`Review ${url} (missing #${id})`);
    return section.textContent.replace(/\s+/g, " ").trim();
  });
  fingerprints[pattern] = createHash("sha256").update(sections.join("\n")).digest("hex");
}
if (process.argv.includes("--update")) {
  await writeFile(baseline, JSON.stringify(fingerprints, null, 2) + "\n");
} else {
  const reviewed = JSON.parse(await readFile(baseline, "utf8"));
  const changed = [...patterns].filter((pattern) => reviewed[pattern] !== fingerprints[pattern]);
  if (changed.length)
    throw new Error(
      `Review updated APG guidance:\n${changed.map((pattern) => base + pattern + "/").join("\n")}`,
    );
}
console.log(`Matched ${report.numPassedTests} passing scenarios to ${patterns.size} APG patterns.`);
