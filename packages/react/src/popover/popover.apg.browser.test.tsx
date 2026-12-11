import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { disclosure } from "../../test/apg/patterns/disclosure.js";
import { Popover, PopoverContent, PopoverTrigger } from "../index.js";

describeApg("Popover", disclosure, {
  ui: (
    <Popover>
      <PopoverTrigger>Show details</PopoverTrigger>
      <PopoverContent aria-label="Details">
        <p>Version 0.1 is ready to explore.</p>
      </PopoverContent>
    </Popover>
  ),
  subject: {
    button: page.getByRole("button", { name: "Show details" }),
    content: page.getByRole("dialog", { name: "Details" }),
  },
});
