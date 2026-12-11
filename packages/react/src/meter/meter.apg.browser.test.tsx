import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { meter } from "../../test/apg/patterns/meter.js";
import { Meter } from "../index.js";

describeApg("Meter", meter, {
  ui: <Meter aria-label="Battery" value={0.6} />,
  subject: { meter: page.getByRole("meter", { name: "Battery" }) },
});
