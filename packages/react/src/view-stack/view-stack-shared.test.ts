import { describe, expect, it } from "vitest";
import { nextMove, openFrom, pathTo, type ViewStackMove } from "./view-stack-shared.js";

const at = (...path: string[]): ViewStackMove => ({ path, previous: null, direction: undefined });

describe("view stack paths", () => {
  it("goes forward to a view that was not open and back to one that was", () => {
    expect(nextMove(at("a"), ["a", "b"]).direction).toBe("forward");
    expect(nextMove(at("a", "b"), ["a", "c"]).direction).toBe("forward");
    expect(nextMove(at("a", "b", "c"), ["a"])).toEqual({
      path: ["a"],
      previous: ["a", "b", "c"],
      direction: "back",
    });
  });

  it("keeps the same move for an equal path and the same direction under an unchanged view", () => {
    const move = nextMove(at("a"), ["a", "b"]);
    expect(nextMove(move, ["a", "b"])).toBe(move);
    expect(nextMove(move, ["c", "b"])).toEqual({ ...move, path: ["c", "b"] });
  });

  it("answers for a view that was just left from the path it was in", () => {
    const move = nextMove(at("a", "b", "c"), ["a"]);
    expect(pathTo(move, "c")).toEqual(["a", "b", "c"]);
    expect(pathTo(move, "a")).toEqual(["a"]);
    expect(pathTo(move, "never")).toEqual([]);
  });

  it("returns to a view that is already open instead of opening it twice", () => {
    expect(openFrom(["a"], "b")).toEqual(["a", "b"]);
    expect(openFrom(["a", "b", "c"], "b")).toEqual(["a", "b"]);
  });
});
