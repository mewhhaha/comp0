import { describe, expect, it } from "vitest";
import { nextWaiting, takeStep, undoable, undoStep } from "./review-queue-model.js";

describe("review queue steps", () => {
  it("goes on after the decided item and comes back for skipped ones", () => {
    const values = ["a", "b", "c", "d"];
    expect(nextWaiting(values, { b: "approved" }, 1)).toBe("c");
    expect(nextWaiting(values, { c: "approved", d: "approved" }, 3)).toBe("a");
    const all = { a: "approved", b: "approved", c: "rejected", d: "approved" } as const;
    expect(nextWaiting(values, all, 0)).toBe("");
  });

  it("undoes a changed verdict back to the earlier one", () => {
    const { decisions, step } = takeStep({ a: "approved" }, ["a", "b"], "rejected");
    expect(decisions).toEqual({ a: "rejected", b: "rejected" });
    expect(undoStep(decisions, step)).toEqual({
      decisions: { a: "approved" },
      values: ["a", "b"],
    });
  });

  it("leaves alone what the app changed after the step", () => {
    const { decisions, step } = takeStep({}, ["a", "b"], "approved");
    const overruled = { ...decisions, a: "rejected" as const };
    expect(undoStep(overruled, step)).toEqual({ decisions: { a: "rejected" }, values: ["b"] });
    expect(undoable({}, [step])).toEqual([]);
    expect(undoable(overruled, [step])).toEqual([step]);
  });
});
