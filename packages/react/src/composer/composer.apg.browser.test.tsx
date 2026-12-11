import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { button } from "../../test/apg/patterns/button.js";
import { Composer, ComposerInput, ComposerSend, ComposerStop } from "../index.js";

describeApg("ComposerSend", button, {
  ui: (
    <Composer defaultValue="Hello">
      <ComposerInput aria-label="Message" />
      <ComposerSend>Send</ComposerSend>
    </Composer>
  ),
  subject: { button: page.getByRole("button", { name: "Send" }) },
});

describeApg("ComposerStop", button, {
  ui: (
    <Composer generating>
      <ComposerInput aria-label="Message" />
      <ComposerSend>Send</ComposerSend>
      <ComposerStop>Stop</ComposerStop>
    </Composer>
  ),
  subject: { button: page.getByRole("button", { name: "Stop" }) },
});
