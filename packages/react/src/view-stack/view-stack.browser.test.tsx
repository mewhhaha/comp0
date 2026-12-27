import { useState, type ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { expectNoAxeViolations } from "../../test/axe.js";
import { cleanupRoots, render } from "../../test/render.js";
import {
  AlertDialog,
  AlertDialogContent,
  Dialog,
  DialogContent,
  DialogTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ViewStack,
  ViewStackBack,
  ViewStackTitle,
  ViewStackTrigger,
  ViewStackView,
} from "../index.js";

afterEach(() => cleanupRoots());

const button = (name: string) => page.getByRole("button", { name, exact: true });
const heading = (name: string) => page.getByRole("heading", { name, exact: true });

function Views({ children }: { children?: ReactNode }) {
  return (
    <>
      <ViewStackView value="settings">
        <ViewStackTitle>Settings</ViewStackTitle>
        <ul>
          <li>
            <ViewStackTrigger value="account">Open account</ViewStackTrigger>
          </li>
          <li>
            <ViewStackTrigger value="privacy">Open privacy</ViewStackTrigger>
          </li>
        </ul>
        {children}
      </ViewStackView>
      <ViewStackView value="account">
        <ViewStackBack />
        <ViewStackTitle>Account</ViewStackTitle>
      </ViewStackView>
      <ViewStackView value="privacy">
        <ViewStackBack />
        <ViewStackTitle>Privacy</ViewStackTitle>
        <label>
          Nickname <input />
        </label>
      </ViewStackView>
    </>
  );
}

describe("ViewStack focus", () => {
  it("goes to the new title, back to the item that led there, and skips hidden views", async () => {
    const { container } = render(
      <ViewStack defaultValue={["settings"]}>
        <Views />
      </ViewStack>,
    );
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect.element(heading("Privacy")).toHaveFocus();
    await expectNoAxeViolations(container, "second view");

    await userEvent.tab();
    await userEvent.keyboard("Ada");
    await userEvent.tab({ shift: true });
    await expect.element(button("Back to Settings")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect.element(button("Open privacy")).toHaveFocus();
    await expectNoAxeViolations(container, "first view again");

    // What was typed is still there.
    await userEvent.keyboard("{Enter}");
    await expect.element(page.getByRole("textbox", { name: "Nickname" })).toHaveValue("Ada");
  });

  it("follows a path the owner changes only when focus was in the view that left", async () => {
    const ui = (path: string[]) => (
      <>
        <ViewStack value={path}>
          <Views />
        </ViewStack>
        <input aria-label="Elsewhere" />
      </>
    );
    const { rerender } = render(ui(["settings", "privacy"]));
    await userEvent.click(page.getByRole("textbox", { name: "Nickname" }));
    rerender(ui(["settings"]));
    await expect.element(button("Open privacy")).toHaveFocus();

    await userEvent.click(page.getByRole("textbox", { name: "Elsewhere" }));
    rerender(ui(["settings", "account"]));
    await expect.element(heading("Account")).toBeVisible();
    await expect.element(page.getByRole("textbox", { name: "Elsewhere" })).toHaveFocus();
  });

  it("works with views that mount only while they are in the path", async () => {
    function Folders() {
      const [path, setPath] = useState(["1"]);
      return (
        <ViewStack value={path} onChange={setPath}>
          {path.map((folder) => (
            <ViewStackView key={folder} value={folder}>
              <ViewStackBack />
              <ViewStackTitle>Folder {folder}</ViewStackTitle>
              <ViewStackTrigger value={`${folder}.1`}>Go deeper</ViewStackTrigger>
            </ViewStackView>
          ))}
        </ViewStack>
      );
    }
    render(<Folders />);
    await userEvent.click(button("Go deeper"));
    await expect.element(heading("Folder 1.1")).toHaveFocus();
    await userEvent.click(button("Go deeper"));
    await expect.element(heading("Folder 1.1.1")).toHaveFocus();
    await userEvent.click(button("Back to Folder 1.1"));
    await expect.element(button("Go deeper")).toHaveFocus();
  });

  it("gives focus to a view that mounts after the path changed", async () => {
    const ui = (loaded: boolean) => (
      <ViewStack defaultValue={["root"]}>
        <ViewStackView value="root" aria-label="Root">
          <ViewStackTrigger value="late">Open late</ViewStackTrigger>
        </ViewStackView>
        {loaded && <ViewStackView value="late" aria-label="Late" />}
      </ViewStack>
    );
    const { rerender } = render(ui(false));
    await userEvent.click(button("Open late"));
    rerender(ui(true));
    // Without a title, the named view takes focus itself.
    await expect.element(page.getByRole("group", { name: "Late" })).toHaveFocus();
  });

  it("moves with a shared back button, which leaves when there is nowhere to go", async () => {
    render(
      <ViewStack defaultValue={["settings", "account"]}>
        <ViewStackBack />
        <ViewStackView value="settings">
          <ViewStackTitle>Settings</ViewStackTitle>
          <ViewStackTrigger value="account">Open account</ViewStackTrigger>
        </ViewStackView>
        <ViewStackView value="account">
          <ViewStackTitle>Account</ViewStackTitle>
        </ViewStackView>
      </ViewStack>,
    );
    await userEvent.click(button("Back to Settings"));
    await expect.element(button("Open account")).toHaveFocus();
    expect(document.querySelector("[data-comp0='view-stack-back']")).toBeNull();
  });

  it("stays inside a popover and a modal dialog", async () => {
    const stack = (
      <ViewStack defaultValue={["settings"]}>
        <Views />
      </ViewStack>
    );
    render(
      <>
        <Popover>
          <PopoverTrigger>Popover</PopoverTrigger>
          <PopoverContent aria-label="Popover settings">{stack}</PopoverContent>
        </Popover>
        <Dialog>
          <DialogTrigger>Dialog</DialogTrigger>
          <DialogContent aria-label="Dialog settings">{stack}</DialogContent>
        </Dialog>
      </>,
    );
    for (const opener of ["Popover", "Dialog"]) {
      await userEvent.click(button(opener));
      await userEvent.click(button("Open account"));
      await expect.element(heading("Account")).toHaveFocus();
      await userEvent.click(button("Back to Settings"));
      await expect.element(button("Open account")).toHaveFocus();
      await userEvent.keyboard("{Escape}");
      await expect.element(button(opener)).toHaveFocus();
    }
  });

  it("returns to the item when a confirmation inside the view goes back", async () => {
    function Guarded() {
      const [path, setPath] = useState(["settings"]);
      const [asking, setAsking] = useState(false);
      return (
        <ViewStack value={path} onChange={setPath}>
          <ViewStackView value="settings">
            <ViewStackTitle>Settings</ViewStackTitle>
            <ViewStackTrigger value="draft">Open draft</ViewStackTrigger>
          </ViewStackView>
          <ViewStackView value="draft">
            <ViewStackTitle>Draft</ViewStackTitle>
            <AlertDialog open={asking} onOpenChange={setAsking}>
              <DialogTrigger>Discard</DialogTrigger>
              <AlertDialogContent aria-label="Discard the draft?">
                <button
                  type="button"
                  onClick={() => {
                    setAsking(false);
                    setPath(["settings"]);
                  }}
                >
                  Yes
                </button>
              </AlertDialogContent>
            </AlertDialog>
          </ViewStackView>
        </ViewStack>
      );
    }
    render(<Guarded />);
    await userEvent.click(button("Open draft"));
    await userEvent.click(button("Discard"));
    await userEvent.click(button("Yes"));
    await expect.element(button("Open draft")).toHaveFocus();
  });
});

describe("ViewStack focus in harder places", () => {
  it("leaves someone typing elsewhere alone when the owner applies a request late", async () => {
    const ui = (path: string[]) => (
      <>
        <ViewStack value={path}>
          <Views />
        </ViewStack>
        <input aria-label="Elsewhere" />
      </>
    );
    const { rerender } = render(ui(["settings"]));
    await userEvent.click(button("Open privacy"));
    await userEvent.click(page.getByRole("textbox", { name: "Elsewhere" }));
    rerender(ui(["settings", "privacy"]));
    await expect.element(heading("Privacy")).toBeVisible();
    await expect.element(page.getByRole("textbox", { name: "Elsewhere" })).toHaveFocus();
  });

  it("goes to the title when the item that led there is disabled by now", async () => {
    const ui = (verified: boolean) => (
      <ViewStack defaultValue={["settings"]}>
        <ViewStackView value="settings">
          <ViewStackTitle>Settings</ViewStackTitle>
          <ViewStackTrigger value="verify" disabled={verified}>
            Verify email
          </ViewStackTrigger>
        </ViewStackView>
        <ViewStackView value="verify">
          <ViewStackBack />
          <ViewStackTitle>Verify</ViewStackTitle>
        </ViewStackView>
      </ViewStack>
    );
    const { rerender } = render(ui(false));
    await userEvent.click(button("Verify email"));
    rerender(ui(true));
    await userEvent.click(button("Back to Settings"));
    await expect.element(heading("Settings")).toHaveFocus();
  });

  it("follows a confirmation outside the stack to the view on screen when it closes", async () => {
    function Guarded() {
      const [path, setPath] = useState(["settings", "draft"]);
      const [asking, setAsking] = useState(false);
      return (
        <>
          <ViewStack value={path} onChange={setPath}>
            {["settings", "draft", "saving", "done"].map((view) => (
              <ViewStackView key={view} value={view}>
                <ViewStackTitle>{view}</ViewStackTitle>
                <button type="button" onClick={() => setAsking(true)}>
                  Send {view}
                </button>
              </ViewStackView>
            ))}
          </ViewStack>
          <Dialog open={asking} onOpenChange={setAsking}>
            <DialogContent aria-label="Send it?">
              <button type="button" onClick={() => setPath(["settings", "saving"])}>
                Yes
              </button>
              <button type="button" onClick={() => setPath(["settings", "done"])}>
                Finish
              </button>
              <button type="button" onClick={() => setAsking(false)}>
                Close
              </button>
            </DialogContent>
          </Dialog>
        </>
      );
    }
    render(<Guarded />);
    await userEvent.click(button("Send draft"));
    await userEvent.click(button("Yes"));
    await userEvent.click(button("Finish"));
    await userEvent.click(button("Close"));
    await expect.element(heading("done")).toHaveFocus();
  });

  it("puts focus on the open view when its popover opens again", async () => {
    render(
      <Popover>
        <PopoverTrigger>Popover</PopoverTrigger>
        <PopoverContent aria-label="Popover settings">
          <ViewStack defaultValue={["settings"]}>
            <Views />
          </ViewStack>
        </PopoverContent>
      </Popover>,
    );
    await userEvent.click(button("Popover"));
    await userEvent.click(button("Open account"));
    await userEvent.keyboard("{Escape}");
    await userEvent.click(button("Popover"));
    await expect.element(button("Back to Settings")).toHaveFocus();
  });
});

describe("ViewStack motion and scrolling", () => {
  it("does not scroll its frame sideways to reach a view that starts outside it", async () => {
    render(
      <ViewStack
        as="div"
        data-testid="frame"
        style={{ width: 200, overflow: "hidden" }}
        defaultValue={["a"]}
      >
        <style>{`
          @keyframes in { from { transform: translateX(200px) } }
          [data-direction][data-current] { animation: in 400ms linear }
        `}</style>
        <ViewStackView value="a">
          <ViewStackTitle>A</ViewStackTitle>
          <ViewStackTrigger value="b">Open b</ViewStackTrigger>
        </ViewStackView>
        <ViewStackView value="b">
          <ViewStackTitle>B</ViewStackTitle>
        </ViewStackView>
      </ViewStack>,
    );
    await userEvent.click(button("Open b"));
    await expect.element(heading("B")).toHaveFocus();
    expect(page.getByTestId("frame").element().scrollLeft).toBe(0);
  });

  it("keeps the scroll position of a view while another covers it", async () => {
    render(
      <ViewStack defaultValue={["list"]}>
        <ViewStackView value="list" data-testid="list" style={{ height: 200, overflowY: "auto" }}>
          <ViewStackTitle>List</ViewStackTitle>
          <div style={{ height: 900 }} />
          <ViewStackTrigger value="detail">Open detail</ViewStackTrigger>
          <div style={{ height: 900 }} />
        </ViewStackView>
        <ViewStackView value="detail">
          <ViewStackBack />
          <ViewStackTitle>Detail</ViewStackTitle>
        </ViewStackView>
      </ViewStack>,
    );
    const list = page.getByTestId("list").element();
    list.scrollTop = 850;
    await userEvent.click(button("Open detail"));
    const left = list.scrollTop;
    await userEvent.click(button("Back to List"));
    await expect.element(button("Open detail")).toHaveFocus();
    expect(left).toBe(0);
    expect(list.scrollTop).toBe(850);
  });

  it("keeps a nested stack's moves to itself", async () => {
    render(
      <ViewStack defaultValue={["outer"]}>
        <ViewStackView value="outer">
          <ViewStackTitle>Outer</ViewStackTitle>
          <ViewStack defaultValue={["inner"]}>
            <ViewStackView value="inner">
              <ViewStackTitle>Inner</ViewStackTitle>
              <ViewStackTrigger value="deep">Open deep</ViewStackTrigger>
            </ViewStackView>
            <ViewStackView value="deep">
              <ViewStackBack />
              <ViewStackTitle>Deep</ViewStackTitle>
            </ViewStackView>
          </ViewStack>
        </ViewStackView>
      </ViewStack>,
    );
    await userEvent.click(button("Open deep"));
    await expect.element(heading("Deep")).toHaveFocus();
    await expect.element(heading("Outer")).toBeVisible();
    await userEvent.click(button("Back to Inner"));
    await expect.element(button("Open deep")).toHaveFocus();
  });
});
