import { describe, expect, it } from "vitest";
import { addSeen, firstGap, mergeRanges, reviewCoverage } from "./review-coverage-model.js";
import { dwelt } from "./screen-tracker.js";

describe("review coverage records", () => {
  it("joins overlapping and touching stretches and keeps them within the part", () => {
    expect(
      mergeRanges([
        [0.5, 0.7],
        [-1, 0.2],
        [0.2, 0.3],
        [0.9, 0.9],
        [0.65, 2],
      ]),
    ).toEqual([
      [0, 0.3],
      [0.5, 1],
    ]);
  });

  it("starts again when the revision changes, and only for that part", () => {
    let value = addSeen({}, "intro", "1", [0, 1]);
    value = addSeen(value, "price", "1", [0, 0.5]);
    expect(reviewCoverage(value, { intro: "1", price: "1", terms: "1" })).toEqual({
      fraction: 0.5,
      parts: {
        intro: { state: "seen", fraction: 1 },
        price: { state: "partial", fraction: 0.5 },
        terms: { state: "unseen", fraction: 0 },
      },
    });
    expect(reviewCoverage(value, { intro: "2", price: "1" }).parts["intro"]?.state).toBe("changed");
    value = addSeen(value, "intro", "2", [0, 0.25]);
    expect(value["intro"]).toEqual({ revision: "2", seen: [[0, 0.25]] });
  });

  it("returns the same value when nothing new was seen", () => {
    const value = addSeen({}, "intro", "1", [0, 0.6]);
    expect(addSeen(value, "intro", "1", [0.1, 0.4])).toBe(value);
  });

  it("finds the first place that was not seen", () => {
    expect(firstGap(undefined, "1")).toBe(0);
    expect(firstGap({ revision: "1", seen: [[0, 0.4]] }, "1")).toBe(0.4);
    expect(firstGap({ revision: "1", seen: [[0.3, 1]] }, "1")).toBe(0);
    expect(firstGap({ revision: "1", seen: [[0, 0.4]] }, "2")).toBe(0);
    expect(firstGap({ revision: "1", seen: [[0, 1]] }, "1")).toBe(0);
  });
});

describe("dwelling", () => {
  const sample = (time: number, from: number, to: number) => ({ time, range: [from, to] as const });

  it("counts only what stayed on screen the whole time", () => {
    const scrolling = [sample(0, 0, 0.5), sample(500, 0.1, 0.6), sample(1000, 0.2, 0.7)];
    expect(dwelt(scrolling, 1000)).toEqual([0.2, 0.5]);
  });

  it("counts nothing before the time is up or while scrolling past", () => {
    expect(dwelt([sample(0, 0, 1), sample(900, 0, 1)], 1000)).toBeNull();
    expect(dwelt([sample(0, 0, 0.2), sample(1000, 0.5, 0.7)], 1000)).toBeNull();
    expect(dwelt([], 1000)).toBeNull();
  });
});
