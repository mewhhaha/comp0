import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { switchPattern } from "../../test/apg/patterns/switch.js";
import { Switch } from "../index.js";

describeApg("Switch", switchPattern, {
  ui: <Switch>Notifications</Switch>,
  subject: { control: page.getByRole("switch", { name: "Notifications" }) },
});
