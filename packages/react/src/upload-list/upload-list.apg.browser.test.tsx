import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { button } from "../../test/apg/patterns/button.js";
import {
  UploadList,
  UploadListItem,
  UploadListName,
  UploadListRemove,
  UploadListRetry,
} from "../index.js";

const ui = (
  <UploadList aria-label="Files">
    <UploadListItem value="plan" status="error">
      <UploadListName>plan.pdf</UploadListName>
      <UploadListRetry>Retry</UploadListRetry>
      <UploadListRemove>Remove</UploadListRemove>
    </UploadListItem>
  </UploadList>
);

describeApg("UploadListRetry", button, {
  ui,
  subject: { button: page.getByRole("button", { name: "Retry plan.pdf" }) },
});

describeApg("UploadListRemove", button, {
  ui,
  subject: { button: page.getByRole("button", { name: "Remove plan.pdf" }) },
});
