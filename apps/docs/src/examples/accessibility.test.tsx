import { expectNoAxeViolations } from "../../../../packages/react/test/axe.js";
import { act } from "react";
import { afterAll, afterEach, beforeAll, describe, it, vi } from "vitest";
import { render } from "../../../../packages/react/test/render.js";
import { exampleRegistry, getExample } from "./registry.js";

const examples = await Promise.all(
  Object.keys(exampleRegistry).map(async (slug) => ({ slug, Example: await getExample(slug) })),
);

describe("component examples", () => {
  // jsdom has no layout engine; wire geometry is exercised in Connect's browser tests.
  beforeAll(() => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    Object.defineProperty(SVGElement.prototype, "getScreenCTM", {
      configurable: true,
      value: () => null,
    });
  });
  afterEach(() => vi.restoreAllMocks());
  afterAll(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(SVGElement.prototype, "getScreenCTM");
  });
  it.each(examples)(
    "$slug has no automated accessibility violations",
    async ({ slug, Example }) => {
      // jsdom cannot load relative media URLs. Keep the initial render stable here.
      // The audio review Playwright test exercises the loaded player.
      if (slug.endsWith("audio-review")) {
        vi.spyOn(globalThis, "fetch").mockImplementation(() => new Promise<Response>(() => {}));
      }
      if (!Example) throw new Error(`Component example "${slug}" is not registered.`);
      const { baseElement } = render(
        <>
          {slug === "password-field" && (
            // jsdom does not load Tailwind. Mirror only the two reveal-label
            // utilities here; the production-browser test checks the real CSS.
            <style>{`
              [data-visible] .group-data-visible\\:hidden,
              :not([data-visible]) > .group-data-visible\\:flex { display: none; }
            `}</style>
          )}
          <Example />
        </>,
      );

      // TableOfContents reads the page a frame after it mounts. Run that update inside act,
      // or it lands in the middle of the axe run whenever axe takes longer than a frame.
      await act(async () => new Promise(requestAnimationFrame));

      await expectNoAxeViolations(baseElement, slug);
    },
  );
});
