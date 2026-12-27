import { act, useState } from "react";
import { virtual } from "@guidepup/virtual-screen-reader";
import { afterEach, describe, expect, it } from "vitest";
import { setup } from "../../test/render.js";
import {
  UploadList,
  UploadListItem,
  UploadListName,
  UploadListCancel,
  UploadListState,
  type UploadStatus,
} from "./index.js";

function Fixture() {
  const [status, setStatus] = useState<UploadStatus>("queued");
  return (
    <UploadList aria-label="Files">
      <UploadListItem value="plan" status={status}>
        <UploadListName>plan.pdf</UploadListName>
        <UploadListState>{status === "queued" ? "Waiting" : "Uploading"}</UploadListState>
        <UploadListCancel>Cancel</UploadListCancel>
      </UploadListItem>
      <li>
        <button type="button" onClick={() => setStatus("uploading")}>
          Start
        </button>
      </li>
    </UploadList>
  );
}

describe("upload list announcements", () => {
  afterEach(async () => {
    await act(() => virtual.stop());
  });

  it("says which file a button is for, then the new state", async () => {
    const { container, getByRole, user } = setup(<Fixture />);
    await act(() => virtual.start({ container }));
    await act(async () => getByRole("button", { name: "Cancel plan.pdf" }).focus());
    expect(await virtual.lastSpokenPhrase()).toBe("button, Cancel plan.pdf");

    await act(() => virtual.clearSpokenPhraseLog());
    await user.click(getByRole("button", { name: "Start" }));
    expect(await virtual.spokenPhraseLog()).toContain("polite: Uploading");
  });
});
