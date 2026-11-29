import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { heard, nvdaPhrases } from "./spoken.js";

// The real-reader spec only runs on a Windows runner; the matching it relies on is checked
// here, on every run, with the phrase shapes NVDA produces.

describe("heard", () => {
  it("finds role, name and state spoken in one utterance", () => {
    expect(
      heard(
        ["Size  Medium  button  collapsed"],
        ["Size", nvdaPhrases.popupButton, nvdaPhrases.collapsed],
      ),
    ).toBe(true);
  });

  it("finds a phrase split across two consecutive utterances", () => {
    expect(
      heard(
        ["Size  Medium", "button  collapsed"],
        ["Size", nvdaPhrases.popupButton, nvdaPhrases.collapsed],
      ),
    ).toBe(true);
  });

  it("does not join utterances that are further apart than two", () => {
    expect(heard(["City", "Filter cities", "collapsed"], ["City", nvdaPhrases.collapsed])).toBe(
      false,
    );
  });

  it("reports a missing term as not heard", () => {
    expect(heard(["Size  Medium  button  collapsed"], ["Size", nvdaPhrases.expanded])).toBe(false);
    expect(heard([], ["Size"])).toBe(false);
  });

  it("hears the collapsed state as a closed popup", () => {
    expect(heard(["Size  Medium  button  collapsed"], ["Size", nvdaPhrases.popupClosed])).toBe(
      true,
    );
    expect(heard(["Size  Medium  button  expanded"], ["Size", nvdaPhrases.popupClosed])).toBe(
      false,
    );
  });

  it("tells checked from not checked", () => {
    const name = "Send me product updates";
    expect(heard([`${name}  check box  not checked`], [name, nvdaPhrases.checked])).toBe(false);
    expect(heard([`${name}  check box  not checked`], [name, nvdaPhrases.unchecked])).toBe(true);
    expect(heard([`${name}  check box  checked`], [name, nvdaPhrases.checked])).toBe(true);
  });

  it("tells selected from not selected", () => {
    expect(heard(["Code  tab  not selected  2 of 2"], ["Code", nvdaPhrases.selected])).toBe(false);
    expect(heard(["Code  tab  selected  2 of 2"], ["Code", nvdaPhrases.selected])).toBe(true);
  });
});

describe("screen reader script", () => {
  it("runs the NVDA project", () => {
    // Vitest runs from the repository root; jsdom gives import.meta.url an http scheme.
    const manifest = JSON.parse(readFileSync("package.json", "utf8")) as {
      scripts: Record<string, string>;
    };

    expect(manifest.scripts["test:screen-reader:nvda"]).toBe(
      "playwright test -c playwright.screen-reader.config.ts --project nvda",
    );
  });
});
