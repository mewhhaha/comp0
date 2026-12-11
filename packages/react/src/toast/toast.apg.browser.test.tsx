import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { alert } from "../../test/apg/patterns/alert.js";
import { Button, Toast, ToastProvider, ToastRegion, useToast } from "../index.js";

function Trigger() {
  const { notify } = useToast();
  return (
    <Button onClick={() => notify("Connection lost.", { kind: "alert", timeout: null })}>
      Go offline
    </Button>
  );
}

describeApg("Toast (alert)", alert, {
  ui: (
    <ToastProvider>
      <Trigger />
      <ToastRegion>{(toast) => <Toast toast={toast} />}</ToastRegion>
    </ToastProvider>
  ),
  subject: {
    trigger: page.getByRole("button", { name: "Go offline" }),
    alert: page.getByRole("alert"),
  },
});
