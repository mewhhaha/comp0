import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { tooltip } from "../../test/apg/patterns/tooltip.js";
import { Tooltip, TooltipContent, TooltipTrigger } from "../index.js";

describeApg("Tooltip", tooltip, {
  ui: (
    <Tooltip>
      <TooltipTrigger>Hover or focus</TooltipTrigger>
      <TooltipContent>Helpful context</TooltipContent>
    </Tooltip>
  ),
  subject: {
    trigger: page.getByRole("button", { name: "Hover or focus" }),
    tooltip: page.getByRole("tooltip"),
  },
});
