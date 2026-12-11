import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { button } from "../../test/apg/patterns/button.js";
import { Editable, EditableInput, EditableView } from "../index.js";

describeApg("EditableView", button, {
  ui: (
    <Editable as="div" defaultValue="Untitled document">
      <EditableView />
      <EditableInput aria-label="Document title" />
    </Editable>
  ),
  subject: { button: page.getByRole("button", { name: "Untitled document" }) },
});
