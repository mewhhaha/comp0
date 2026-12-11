import { expect } from "vitest";
import { type Locator } from "vitest/browser";
import {
  expectAttribute,
  expectFocus,
  expectNamed,
  focus,
  press,
  tabInto,
  type Pattern,
} from "../harness.js";

type CarouselSubject = {
  carousel: Locator;
  /** The visible slide. */
  slide: Locator;
  next: Locator;
  previous: Locator;
  /** The element that announces slide changes. */
  live: Locator;
};

type AutoRotatingSubject = {
  rotation: Locator;
  live: Locator;
};

export const carousel = {
  title: "Carousel",
  path: "carousel",
  checks: {
    "is a named region or group described as a carousel": async ({ carousel }) => {
      expect(["region", "group"]).toContain(carousel.element().getAttribute("role") ?? "region");
      await expectAttribute(carousel, "aria-roledescription", "carousel");
      await expectNamed(carousel);
    },
    "each slide is a named group described as a slide": async ({ slide }) => {
      await expect.element(slide).toHaveRole("group");
      await expectAttribute(slide, "aria-roledescription", "slide");
      await expectNamed(slide);
    },
    "Next and Previous are named buttons that keep focus": async ({ next, previous }) => {
      for (const control of [next, previous]) {
        await expect.element(control).toHaveRole("button");
        await expectNamed(control);
        focus(control);
        await press("{Enter}");
        await expectFocus(control);
      }
    },
    "the slides announce changes politely": async ({ live }) => {
      await expectAttribute(live, "aria-live", "polite");
    },
  },
} satisfies Pattern<CarouselSubject>;

export const autoRotatingCarousel = {
  title: "Carousel (auto-rotating)",
  path: "carousel",
  checks: {
    "the rotation control comes first in the Tab order": async ({ rotation }) => {
      await tabInto();
      await expectFocus(rotation);
    },
    "the rotation control is a button named after its action": async ({ rotation }) => {
      await expect.element(rotation).toHaveRole("button");
      await expect.element(rotation).not.toHaveAttribute("aria-pressed");
      const label = () => rotation.element().getAttribute("aria-label");
      await tabInto();
      const name = label() ?? rotation.element().textContent;
      await press("{Enter}");
      await expect.poll(() => label() ?? rotation.element().textContent).not.toBe(name);
    },
    "rotating slides are not announced, and stopped ones are": async ({ live }) => {
      await expectAttribute(live, "aria-live", "off");
      await tabInto();
      await expectAttribute(live, "aria-live", "polite");
    },
  },
} satisfies Pattern<AutoRotatingSubject>;
