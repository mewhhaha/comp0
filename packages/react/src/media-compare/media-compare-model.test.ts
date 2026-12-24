import { describe, expect, it } from "vitest";
import {
  audibleShare,
  clampPosition,
  describePosition,
  type MediaCompareMode,
  versionStyle,
} from "./media-compare-model.js";

const balance = { mode: "wipe", position: 30, shown: "after" } as const;

describe("media compare model", () => {
  it("clamps positions and falls back to the middle", () => {
    expect([-5, 40, 130, Number.NaN].map(clampPosition)).toEqual([0, 40, 100, 50]);
  });

  it("clips the two versions of a wipe at the same seam", () => {
    expect(versionStyle("before", balance).clipPath).toBe("inset(0 70% 0 0)");
    expect(versionStyle("after", balance).clipPath).toBe("inset(0 0 0 30%)");
  });

  it("weights an onion skin so the versions add up to one", () => {
    const skin = { ...balance, mode: "onion-skin" } as const;
    expect(versionStyle("before", skin).opacity).toBeCloseTo(0.7);
    expect(versionStyle("after", skin).opacity).toBeCloseTo(0.3);
  });

  it("hides the version a switch does not show from everyone", () => {
    const flip = { ...balance, mode: "switch" } as const;
    expect(versionStyle("before", flip).visibility).toBe("hidden");
    expect(versionStyle("after", flip).visibility).toBeUndefined();
  });

  it("leaves side-by-side layout to the consumer", () => {
    expect(versionStyle("before", { ...balance, mode: "side-by-side" })).toEqual({});
  });

  it("never plays more than one full level in total", () => {
    const modes: MediaCompareMode[] = [
      "side-by-side",
      "wipe",
      "onion-skin",
      "difference",
      "switch",
    ];
    for (const mode of modes) {
      for (const timeline of [true, false]) {
        const options = { ...balance, mode, timeline, progress: 0.5 };
        expect(audibleShare("before", options) + audibleShare("after", options)).toBe(1);
      }
    }
  });

  it("splits sound along the timeline and a video by what covers more", () => {
    const sound = { ...balance, timeline: true };
    expect(audibleShare("before", { ...sound, progress: 0.2 })).toBe(1);
    expect(audibleShare("after", { ...sound, progress: 0.4 })).toBe(1);
    const video = { ...balance, timeline: false, progress: 0 };
    expect(audibleShare("after", video)).toBe(1);
    expect(audibleShare("after", { ...video, position: 60 })).toBe(0);
  });

  it("describes what is showing in the direction each mode moves", () => {
    expect(describePosition("wipe", 30)).toBe("30% before, 70% after");
    expect(describePosition("onion-skin", 30)).toBe("70% before, 30% after");
  });
});
