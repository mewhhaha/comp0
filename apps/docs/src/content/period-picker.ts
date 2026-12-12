import { p, prop } from "./define.js";
import type { StateHook } from "./types.js";

export function periodPickerParts(root: string, format: string, page: string, grid: string) {
  const step = [
    prop("as", "ElementType", "Defaults to button."),
    prop("aria-label", "string", "Translate the navigation action here when using a custom icon."),
    prop("disabled", "boolean", "Disable this navigation button."),
  ];
  return [
    p(root, "root", "Shares the selected value, visible page and open state.", false, false, [
      prop("as", "ElementType", "Optional wrapper element."),
      prop("id", "string", "Trigger ID and base for the field and popover IDs."),
      prop(
        "value / defaultValue",
        "string",
        "Controlled or initial value in " +
          format +
          " format. An empty string clears the selection.",
      ),
      prop(
        "onChange",
        "(value: string) => void",
        "Receives a committed value. Moving focus leaves the selection unchanged.",
      ),
      prop(
        "min / max",
        "string",
        "Inclusive limits in " +
          format +
          " format. Invalid or out-of-range selections display and submit an empty string.",
      ),
      prop(
        "locale",
        "string",
        "Language tag for Gregorian date formatting. Defaults to the runtime locale.",
      ),
      prop("open / defaultOpen", "boolean", "Controlled or initial visibility of the popover."),
      prop(
        "onOpenChange",
        "(open: boolean) => void",
        "Receives a request to open or close the popover.",
      ),
      prop("name / form", "string", "Submission name and optional external form ID."),
      prop(
        "disabled / invalid / required",
        "boolean",
        "Disable interaction and submission, mark a field error, or require a selection.",
      ),
    ]),
    p("Label", "label", "Names the field and activates its trigger."),
    p(
      root + "Trigger",
      "trigger",
      "Shows the formatted selection and opens the picker.",
      true,
      false,
      [
        prop("as", "ElementType", "Defaults to button."),
        prop(
          "children",
          "ReactNode",
          "Optional replacement for the formatted value. Include the current selection in custom content.",
        ),
      ],
    ),
    p(root + "Popover", "content", "A nonmodal dialog anchored to the trigger.", true, false, [
      prop("as", "ElementType", "Defaults to div."),
      prop("aria-label", "string", "Accessible name for the dialog."),
      prop("placement", "PopoverPlacement", "Anchor position such as bottom start."),
      prop("offset", "number", "Gap from the anchor in pixels."),
    ]),
    p(root + "Previous", "trigger", "Show the previous " + page + ".", true, true, step),
    p(root + "Header", "label", "Announces the visible " + page + " as it changes.", true, true, [
      prop("as", "ElementType", "Defaults to span."),
    ]),
    p(root + "Next", "trigger", "Show the next " + page + ".", true, true, step),
    p(root + "Grid", "item", grid, true, false, [
      prop("as", "ElementType", "Defaults to a table with the grid role."),
    ]),
  ];
}

export function periodPickerHooks(root: string): StateHook[] {
  return [
    {
      attribute: "[data-open]",
      on: root + "Trigger and " + root + "Popover",
      meaning: "The chooser is open.",
    },
    {
      attribute: "[data-selected]",
      on: root + "Grid buttons",
      meaning: "The committed selection. Its grid cell exposes aria-selected.",
    },
    {
      attribute: "[data-current]",
      on: root + "Grid buttons",
      meaning: "The period containing today.",
    },
    {
      attribute: "[data-value]",
      on: root + " and " + root + "Grid buttons",
      meaning: "The selected value on a wrapper or the button’s own value.",
    },
    {
      attribute: "[data-disabled]",
      on: root + " and " + root + "Grid buttons",
      meaning: "The picker or an individual choice is unavailable.",
    },
    {
      attribute: "[aria-disabled]",
      on: root + "Previous and " + root + "Next",
      meaning: "The adjacent page is outside the allowed range.",
    },
    { attribute: "[data-invalid]", on: root, meaning: "The optional wrapper reflects invalid." },
    { attribute: "[data-required]", on: root, meaning: "The optional wrapper reflects required." },
  ];
}
