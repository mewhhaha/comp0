import type { Page } from "@playwright/test";

type FrameTarget = {
  selector: string;
  attributes?: string[];
  style?: string[];
};

export type RenderFrame = {
  time: number;
  elements: {
    text: string;
    attributes: Record<string, string | null>;
    style: Record<string, string>;
  }[];
};

type FrameWindow = Window & { comp0RenderFrames?: RenderFrame[] };

/** Samples visible state before each repaint opportunity, starting before hydration. */
export async function recordRenderFrames(page: Page, target: FrameTarget) {
  await page.addInitScript(({ selector, attributes = [], style = [] }) => {
    const frames: RenderFrame[] = [];
    (window as FrameWindow).comp0RenderFrames = frames;
    function record(time: number) {
      const elements = [...document.querySelectorAll(selector)].flatMap((element) => {
        if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) {
          return [];
        }
        const computed = getComputedStyle(element);
        return [
          {
            text: element.textContent?.trim() ?? "",
            attributes: Object.fromEntries(
              attributes.map((name) => [name, element.getAttribute(name)]),
            ),
            style: Object.fromEntries(style.map((name) => [name, computed.getPropertyValue(name)])),
          },
        ];
      });
      frames.push({ time, elements });
      requestAnimationFrame(record);
    }
    requestAnimationFrame(record);
  }, target);

  return () => page.evaluate(() => (window as FrameWindow).comp0RenderFrames ?? []);
}
