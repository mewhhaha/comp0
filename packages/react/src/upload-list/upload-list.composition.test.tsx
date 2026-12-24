import { act, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { setup } from "../../test/render.js";
import {
  UploadList,
  UploadListCancel,
  UploadListItem,
  UploadListName,
  UploadListProgress,
  UploadListRemove,
  UploadListRetry,
  UploadListState,
  type UploadStatus,
} from "./index.js";

type Upload = { id: string; status: UploadStatus; progress?: number };

function Host({ initial, onCancel }: { initial: Upload[]; onCancel?: (id: string) => void }) {
  const [files, setFiles] = useState(initial);
  const drop = (id: string) => setFiles((all) => all.filter((file) => file.id !== id));
  const set = (id: string, status: UploadStatus) =>
    setFiles((all) => all.map((file) => (file.id === id ? { ...file, status } : file)));
  return (
    <>
      <UploadList
        aria-label="Files"
        onCancel={(id) => {
          onCancel?.(id);
          drop(id);
        }}
        onRetry={(id) => set(id, "uploading")}
        onRemove={drop}
      >
        {files.map((file) => (
          <UploadListItem
            key={file.id}
            value={file.id}
            status={file.status}
            progress={file.progress}
          >
            <UploadListName>{file.id}</UploadListName>
            <UploadListState>{file.status}</UploadListState>
            <UploadListProgress />
            <UploadListRetry>Retry</UploadListRetry>
            <UploadListCancel>Cancel</UploadListCancel>
            <UploadListRemove>Remove</UploadListRemove>
          </UploadListItem>
        ))}
      </UploadList>
      <button type="button" onClick={() => files[0] && set(files[0].id, "complete")}>
        Finish first
      </button>
    </>
  );
}

describe("upload list composition", () => {
  it("shows the buttons and the progress bar that fit each state, named after the file", () => {
    const { getByRole, queryByRole } = setup(
      <Host
        initial={[
          { id: "a.pdf", status: "uploading", progress: 0.4 },
          { id: "b.pdf", status: "queued" },
          { id: "c.pdf", status: "error" },
          { id: "d.pdf", status: "complete" },
        ]}
      />,
    );
    const bar = getByRole("progressbar", { name: "a.pdf" });
    expect(bar.getAttribute("aria-valuenow")).toBe("0.4");
    expect(getByRole("button", { name: "Cancel a.pdf" })).toBeTruthy();
    expect(queryByRole("button", { name: "Remove a.pdf" })).toBeNull();
    expect(getByRole("button", { name: "Cancel b.pdf" })).toBeTruthy();
    expect(queryByRole("progressbar", { name: "b.pdf" })).toBeNull();
    expect(getByRole("button", { name: "Retry c.pdf" })).toBeTruthy();
    expect(getByRole("button", { name: "Remove c.pdf" })).toBeTruthy();
    expect(queryByRole("button", { name: "Cancel d.pdf" })).toBeNull();
    expect(getByRole("button", { name: "Remove d.pdf" })).toBeTruthy();
  });

  it("leaves the progress unknown until there is a number", () => {
    const { getByRole } = setup(<Host initial={[{ id: "a.pdf", status: "uploading" }]} />);
    expect(getByRole("progressbar").hasAttribute("aria-valuenow")).toBe(false);
  });

  it("moves focus to the next file, then to the list once it is empty", async () => {
    const onCancel = vi.fn();
    const { getByRole, user } = setup(
      <Host
        initial={[
          { id: "a.pdf", status: "uploading" },
          { id: "b.pdf", status: "complete" },
        ]}
        onCancel={onCancel}
      />,
    );
    act(() => getByRole("button", { name: "Cancel a.pdf" }).focus());
    await user.keyboard("{Enter}");
    expect(onCancel).toHaveBeenCalledWith("a.pdf");
    expect(document.activeElement).toBe(getByRole("button", { name: "Remove b.pdf" }));
    await user.keyboard("{Enter}");
    expect(document.activeElement).toBe(getByRole("list", { name: "Files" }));
  });

  it("keeps focus in the file when its button gives way to another", async () => {
    const { getByRole, user } = setup(<Host initial={[{ id: "a.pdf", status: "error" }]} />);
    act(() => getByRole("button", { name: "Retry a.pdf" }).focus());
    await user.keyboard("{Enter}");
    expect(document.activeElement).toBe(getByRole("button", { name: "Cancel a.pdf" }));
    // The upload can also finish while its Cancel button has focus.
    await act(async () => getByRole("button", { name: "Finish first" }).click());
    expect(document.activeElement).toBe(getByRole("button", { name: "Remove a.pdf" }));
  });

  it("leaves focus alone when it is somewhere else", async () => {
    const { getByRole, user } = setup(<Host initial={[{ id: "a.pdf", status: "uploading" }]} />);
    await user.click(getByRole("button", { name: "Finish first" }));
    expect(document.activeElement).toBe(getByRole("button", { name: "Finish first" }));
  });
});
