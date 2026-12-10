import { expect, it } from "vitest";
import { createTextAnchor, textareaSourceOffset } from "./text-review-range.js";

it("maps a textarea selection after mixed newline sequences into source offsets", () => {
  const text = "Alpha\r\nBeta\rGamma\r\nDelta";
  const start = textareaSourceOffset(text, 17);
  const end = textareaSourceOffset(text, 22);
  expect(createTextAnchor(text, start, end)).toEqual({
    start: 19,
    end: 24,
    exact: "Delta",
    prefix: "Alpha\r\nBeta\rGamma\r\n",
    suffix: "",
  });
});
