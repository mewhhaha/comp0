import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { dialog } from "../../test/apg/patterns/dialog.js";
import { Button, Tour, TourContent, TourTrigger } from "../index.js";

const steps = [{ target: "search", title: "Find anything" }];

describeApg("Tour", dialog, {
  ui: (
    <Tour steps={steps}>
      <TourTrigger>Start tour</TourTrigger>
      <button type="button" data-tour-target="search">
        Search
      </button>
      <TourContent aria-label="Product tour">
        <Button>Skip tour</Button>
        <Button>Next</Button>
      </TourContent>
    </Tour>
  ),
  subject: {
    opener: page.getByRole("button", { name: "Start tour" }),
    dialog: page.getByRole("dialog", { name: "Product tour" }),
  },
});
