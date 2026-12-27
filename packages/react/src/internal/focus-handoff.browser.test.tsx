import { act, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { cleanupRoots, render } from "../../test/render.js";
import {
  AlertDialog,
  AlertDialogContent,
  Dialog,
  DialogContent,
  Tag,
  TagGroup,
  TagList,
  ToolCall,
  ToolCallApprove,
  ToolCallDecision,
  ViewStack,
  ViewStackTitle,
  ViewStackView,
} from "../index.js";

afterEach(cleanupRoots);

/** Removes a part with `change`, then focuses the note field, as an app can. */
function useNote() {
  const note = useRef<HTMLInputElement>(null);
  return {
    field: <input ref={note} aria-label="Note" />,
    focusAfter(change: () => void) {
      flushSync(change);
      note.current?.focus();
    },
  };
}

function Tags({ focusNote = true }: { focusNote?: boolean }) {
  const [tags, setTags] = useState(["first", "second"]);
  const { field, focusAfter } = useNote();
  const remove = () => setTags(["first"]);
  return (
    <>
      {field}
      <TagGroup as="div" aria-label="Tags">
        <TagList>
          {tags.map((tag) => (
            <Tag key={tag} value={tag} textValue={tag}>
              {tag}
              {tag === "second" && (
                <button type="button" onClick={() => (focusNote ? focusAfter(remove) : remove())}>
                  Go
                </button>
              )}
            </Tag>
          ))}
        </TagList>
      </TagGroup>
    </>
  );
}

function ConfirmedTags() {
  const [tags, setTags] = useState(["first", "second"]);
  const [open, setOpen] = useState(false);
  return (
    <>
      <TagGroup as="div" aria-label="Tags">
        <TagList>
          {tags.map((tag) => (
            <Tag key={tag} value={tag} textValue={tag}>
              {tag}
              {tag === "second" && (
                <button type="button" onClick={() => setOpen(true)}>
                  Go
                </button>
              )}
            </Tag>
          ))}
        </TagList>
      </TagGroup>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent portal={false} aria-label="Remove it?">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setTags(["first"]);
            }}
          >
            Yes
          </button>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function Approval() {
  const [status, setStatus] = useState<"approval" | "running">("approval");
  const { field, focusAfter } = useNote();
  return (
    <>
      {field}
      <ToolCall status={status} aria-label="Send mail">
        <ToolCallDecision>
          <ToolCallApprove onClick={() => focusAfter(() => setStatus("running"))}>
            Go
          </ToolCallApprove>
        </ToolCallDecision>
      </ToolCall>
    </>
  );
}

/** Focuses itself in the same commit that changes the view. */
function StepNote({ active }: { active: boolean }) {
  const note = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (active) note.current?.focus();
  }, [active]);
  return <input ref={note} aria-label="Note" />;
}

function Views() {
  const [path, setPath] = useState(["start"]);
  return (
    <>
      <StepNote active={path.length > 1} />
      <ViewStack value={path}>
        {path.length === 1 && (
          <ViewStackView value="start">
            <ViewStackTitle>Start</ViewStackTitle>
            <button type="button" onClick={() => setPath(["start", "end"])}>
              Go
            </button>
          </ViewStackView>
        )}
        <ViewStackView value="end">
          <ViewStackTitle>End</ViewStackTitle>
        </ViewStackView>
      </ViewStack>
    </>
  );
}

const settle = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 50)));

async function goInDialog(content: ReactNode) {
  render(
    <Dialog defaultOpen>
      <DialogContent aria-label="Edit">{content}</DialogContent>
    </Dialog>,
  );
  await userEvent.click(page.getByRole("button", { name: "Go" }));
  await settle();
}

describe("handing on focus inside a modal dialog", () => {
  it.each([
    ["a tag", <Tags key="tags" />],
    ["a tool call's decision", <Approval key="approval" />],
    ["a view", <Views key="views" />],
  ])("leaves focus where the app put it after removing %s", async (_part, content) => {
    await goInDialog(content);
    await expect.element(page.getByRole("textbox", { name: "Note" })).toHaveFocus();
  });

  it("moves focus on when a confirmation in the same dialog removes the part and closes", async () => {
    await goInDialog(<ConfirmedTags />);
    await userEvent.click(page.getByRole("button", { name: "Yes" }));
    await settle();
    await expect.element(page.getByRole("row", { name: "first" })).toHaveFocus();
  });

  it("still moves focus on when the removed part took it along", async () => {
    await goInDialog(<Tags focusNote={false} />);
    await expect.element(page.getByRole("row", { name: "first" })).toHaveFocus();
  });
});
