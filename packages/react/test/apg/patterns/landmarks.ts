import { expect } from "vitest";
import { type Locator } from "vitest/browser";
import { expectNamed, type Pattern } from "../harness.js";

type LandmarkSubject = {
  landmark: Locator;
  role: "complementary" | "form" | "navigation" | "region" | "search";
};

/** A landmark, whose role the subject gives. */
export const landmarks = {
  title: "Landmarks",
  path: "landmarks",
  checks: {
    "has its landmark role and an accessible name": async ({ landmark, role }) => {
      await expect.element(landmark).toHaveRole(role);
      await expectNamed(landmark);
    },
  },
} satisfies Pattern<LandmarkSubject>;
