import { describe, expect, it } from "vitest";
import { parseByteRange } from "./byte-range.js";

describe("parseByteRange", () => {
  it.each([
    ["bytes=0-1", { start: 0, end: 1 }],
    ["bytes=10-", { start: 10, end: 99 }],
    ["bytes=10-500", { start: 10, end: 99 }],
    ["bytes=-20", { start: 80, end: 99 }],
    ["bytes=-500", { start: 0, end: 99 }],
  ])("reads %s", (header, range) => {
    expect(parseByteRange(header, 100)).toEqual(range);
  });

  it.each([null, "", "bytes=-", "bytes=5-2", "bytes=0-1,4-5", "items=0-1"])(
    "sends the whole file for %s",
    (header) => {
      expect(parseByteRange(header, 100)).toBeNull();
    },
  );

  it.each(["bytes=100-", "bytes=-0"])("cannot satisfy %s", (header) => {
    expect(parseByteRange(header, 100)).toBe("unsatisfiable");
  });
});
