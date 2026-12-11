import { expect } from "vitest";
import { type Locator } from "vitest/browser";
import { expectNamed, type Pattern } from "../harness.js";

export const meter = {
  title: "Meter",
  path: "meter",
  checks: {
    "has the meter role and an accessible name": async ({ meter }) => {
      await expect.element(meter).toHaveRole("meter");
      await expectNamed(meter);
    },
    "its value lies within its range": async ({ meter }) => {
      const number = (name: string) =>
        Number.parseFloat(meter.element().getAttribute(`aria-value${name}`) ?? "");
      expect(number("now")).toBeGreaterThanOrEqual(number("min"));
      expect(number("now")).toBeLessThanOrEqual(number("max"));
    },
  },
} satisfies Pattern<{ meter: Locator }>;
