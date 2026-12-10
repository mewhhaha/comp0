import { describe, expect, it } from "vitest";
import { validateResponse } from "../../genui/src/index.js";

const chunkSize = 128;
const samples = 7;

function measure(source: string, chunksPerFrame: number) {
  let prefixMs = 0;
  let validations = 0;
  let firstTextByte: number | undefined;
  const lastPrefix = Math.floor((source.length - 1) / chunkSize) * chunkSize;
  for (let end = chunkSize; end <= lastPrefix;) {
    const prefix = source.slice(0, end);
    const start = performance.now();
    const result = validateResponse(prefix, { complete: false });
    prefixMs += performance.now() - start;
    validations += 1;
    const children = result.root?.props.children;
    if (firstTextByte === undefined && Array.isArray(children) && children.length > 0) {
      firstTextByte = end;
    }
    if (end === lastPrefix) break;
    end = Math.min(end + chunksPerFrame * chunkSize, lastPrefix);
  }
  const start = performance.now();
  const result = validateResponse(source);
  const finalMs = performance.now() - start;
  expect(result.errors).toEqual([]);
  return { prefixMs, finalMs, firstTextByte, validations };
}

function median(values: number[]) {
  return values.sort((first, second) => first - second)[Math.floor(values.length / 2)]!.toFixed(2);
}

describe("GenUI JSON streaming", () => {
  it("measures cumulative prefix and final validation", () => {
    const results = [
      "Components | Chunks per frame | Validations | First text byte | Prefix ms | Final ms",
    ];
    for (const size of [400, 800]) {
      const source = JSON.stringify({
        type: "Stack",
        children: Array.from({ length: size }, (_, index) => ({
          type: "Text",
          text: `Item ${index}`,
        })),
      });
      // One chunk per frame is the no-coalescing case. The burst schedules publish the first
      // chunk immediately, then the latest accumulated prefix once per frame.
      for (const chunksPerFrame of [1, 4, 8]) {
        measure(source, chunksPerFrame);
        const runs = Array.from({ length: samples }, () => measure(source, chunksPerFrame));
        results.push(
          [
            size,
            chunksPerFrame,
            runs[0]!.validations,
            runs[0]!.firstTextByte,
            median(runs.map((run) => run.prefixMs)),
            median(runs.map((run) => run.finalMs)),
          ].join(" | "),
        );
      }
    }
    console.log(results.join("\n"));
  }, 30_000);
});
