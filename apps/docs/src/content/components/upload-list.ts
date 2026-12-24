import { component, p, prop } from "../define.js";

export default component({
  slug: "upload-list",
  title: "Upload List",
  group: "actions",
  summary: "Files on their way to a server, each with its progress and a way to stop or retry it.",
  analogy: "Like the parcel counter: every parcel has a slip that says where it is.",
  whenToUse:
    "Use it wherever files upload one by one. Pair it with DropZone and FileTrigger, which pick the files. For files in a chat message use ComposerAttachments.",
  steps: {
    main: "Render one UploadListItem per file and pass its status and progress.",
    supporting:
      "Show UploadListName, then UploadListState in words, UploadListProgress, and the buttons.",
    behavior:
      "Handle onCancel, onRetry and onRemove. You own the uploads, so the list works with any server.",
    code: '<UploadList aria-label="Uploads" onCancel={abort} onRetry={send} onRemove={drop}>\n  <UploadListItem value={file.id} status={file.status} progress={file.progress}>\n    <UploadListName>{file.name}</UploadListName>\n    <UploadListState>{labels[file.status]}</UploadListState>\n    <UploadListProgress />\n    <UploadListRetry>Retry</UploadListRetry>\n    <UploadListCancel>Cancel</UploadListCancel>\n    <UploadListRemove>Remove</UploadListRemove>\n  </UploadListItem>\n</UploadList>;',
  },
  imports: [
    "UploadList",
    "UploadListCancel",
    "UploadListItem",
    "UploadListName",
    "UploadListProgress",
    "UploadListRemove",
    "UploadListRetry",
    "UploadListState",
  ],
  snippet:
    '<UploadList aria-label="Uploads"><UploadListItem value="plan" status="uploading" progress={0.4}><UploadListName>plan.pdf</UploadListName><UploadListState>Uploading</UploadListState><UploadListProgress /><UploadListRetry>Retry</UploadListRetry><UploadListCancel>Cancel</UploadListCancel><UploadListRemove>Remove</UploadListRemove></UploadListItem></UploadList>',
  parts: [
    p("UploadList", "root", "List of the files. Name it with aria-label.", true, false, [
      prop("onCancel", "(value: string) => void", "Stop a queued or uploading file and drop it."),
      prop("onRetry", "(value: string) => void", "Send a failed file again."),
      prop("onRemove", "(value: string) => void", "Drop a file that finished or failed."),
      prop("as", "ElementType", "Renders another element in place of the ul."),
    ]),
    p("UploadListItem", "region", "One file.", true, false, [
      prop("value", "string", "Identifies the file; the callbacks receive it."),
      prop(
        "status",
        '"queued" | "uploading" | "complete" | "error"',
        "Where the upload stands. It decides which buttons render.",
      ),
      prop("progress", "number", "The share sent, from 0 to 1. Leave it out while unknown."),
    ]),
    p("UploadListName", "label", "The file's name, which also names its buttons."),
    p("UploadListState", "feedback", "The state in words, announced politely when it changes."),
    p("UploadListProgress", "value", "Progress bar; renders only while uploading.", true, true),
    p("UploadListRetry", "trigger", "Sends a failed file again.", true, true),
    p("UploadListCancel", "trigger", "Stops a queued or uploading file.", true, true),
    p("UploadListRemove", "trigger", "Drops a file that finished or failed.", true, true),
  ],
  keyboard: [
    { keys: ["Tab"], action: "Moves through the buttons of every file." },
    { keys: ["Enter"], action: "Presses the focused button." },
    { keys: ["Space"], action: "Presses the focused button." },
  ],
  stateHooks: [
    {
      attribute: "[data-status]",
      on: "UploadListItem, UploadListState",
      meaning: "queued, uploading, complete, or error.",
    },
    { attribute: "[data-busy]", on: "UploadListItem", meaning: "The file is uploading." },
    {
      attribute: "--comp0-progress-value",
      on: "UploadListProgress",
      meaning: "The share sent, from 0 to 1.",
    },
  ],
  form: "UploadList creates no form values. Keep the ids your server returns in a hidden input.",
  accessibility: [
    "Label each button with the action alone, such as Retry. The file's name is added after it.",
    "Keep percentages out of UploadListState, or every step is announced. The progress bar carries them.",
    "When Retry gives way to Cancel, or Cancel to Remove, focus moves to the button that took its place.",
    "After a file leaves, focus moves to the next file, then to the list. Keep the empty list mounted.",
    "Say why an upload failed in words, not only with color.",
  ],
  related: ["drop-zone", "file-trigger", "progress-bar", "composer"],
});
