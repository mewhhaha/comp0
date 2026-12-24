import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { toggleButton } from "../../test/apg/patterns/button.js";
import { ShortcutRecorder, ShortcutRecorderTrigger, ShortcutRecorderValue } from "../index.js";

describeApg("ShortcutRecorderTrigger", toggleButton, {
  ui: (
    <ShortcutRecorder>
      <ShortcutRecorderTrigger aria-label="Search shortcut">
        <ShortcutRecorderValue>Not set</ShortcutRecorderValue>
      </ShortcutRecorderTrigger>
    </ShortcutRecorder>
  ),
  subject: { button: page.getByRole("button", { name: /^Search shortcut/ }) },
});
