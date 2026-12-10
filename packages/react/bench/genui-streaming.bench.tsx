import { act, Profiler } from "react";
import { createRoot } from "react-dom/client";
import { describe, it } from "vitest";
import { GenUI } from "../../genui/src/index.js";

// Streams a JSON response into GenUI in 128-byte chunks, delivering several chunks per frame as a
// fast model does. Uses only the public GenUI API, so the same file measures an older commit:
// check it out and run `pnpm bench packages/react/bench/genui-streaming.bench.tsx` again.

const CHUNK = 128;
const REPEATS = 5;
const SIZES = [400, 800];
const CHUNKS_PER_FRAME = [1, 4, 8];

function responseOf(size: number) {
  return JSON.stringify({
    type: "Stack",
    children: Array.from({ length: size }, (_, index) => ({ type: "Text", text: `Item ${index}` })),
  });
}

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

/** Profiler commits and render time for the whole stream, then the final response. */
async function stream(source: string, chunksPerFrame: number) {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  let commits = 0;
  let renderMs = 0;
  const onRender = (_id: string, _phase: string, duration: number) => {
    commits += 1;
    renderMs += duration;
  };
  const show = (response: string, streaming: boolean) =>
    act(() =>
      root.render(
        <Profiler id="bench" onRender={onRender}>
          <GenUI response={response} streaming={streaming} />
        </Profiler>,
      ),
    );
  for (let end = CHUNK; end < source.length;) {
    for (let chunk = 0; chunk < chunksPerFrame && end < source.length; chunk += 1) {
      await show(source.slice(0, end), true);
      end += CHUNK;
    }
    await act(nextFrame);
  }
  await show(source, false);
  await act(async () => root.unmount());
  container.remove();
  return { commits, renderMs };
}

describe("GenUI JSON streaming", () => {
  it("measures a streamed response by chunks per frame", { timeout: 300_000 }, async () => {
    const lines = ["nodes | chunks per frame | commits | render ms"];
    for (const size of SIZES) {
      const source = responseOf(size);
      for (const chunksPerFrame of CHUNKS_PER_FRAME) {
        await stream(source, chunksPerFrame);
        const runs = [];
        for (let run = 0; run < REPEATS; run += 1) runs.push(await stream(source, chunksPerFrame));
        runs.sort((a, b) => a.renderMs - b.renderMs);
        const middle = runs[Math.floor(runs.length / 2)]!;
        lines.push(
          `${size} | ${chunksPerFrame} | ${middle.commits} | ${middle.renderMs.toFixed(1)}`,
        );
      }
    }
    console.log(lines.join("\n"));
  });
});
