import { useState } from "react";
import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { alert } from "../../test/apg/patterns/alert.js";
import { Alert, Button } from "../index.js";

function Fixture() {
  const [failed, setFailed] = useState(false);
  return (
    <>
      <Button onClick={() => setFailed(true)}>Process payment</Button>
      {failed && <Alert>Payment failed.</Alert>}
    </>
  );
}

describeApg("Alert", alert, {
  ui: <Fixture />,
  subject: {
    trigger: page.getByRole("button", { name: "Process payment" }),
    alert: page.getByRole("alert"),
  },
});
