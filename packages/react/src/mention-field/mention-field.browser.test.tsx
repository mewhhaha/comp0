import { act } from "react";
import { page, userEvent } from "vitest/browser";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.js";
import { cleanupRoots, render } from "../../test/render.js";
import {
  Label,
  ListBox,
  ListBoxOption,
  MentionField,
  MentionFieldInput,
  MentionFieldPopover,
} from "../index.js";

afterEach(cleanupRoots);

describe("MentionField browser interactions", () => {
  it("keeps the first filtered mention active after the query changes", async () => {
    const { unmount } = render(
      <MentionField as="div" defaultValue="Could @">
        <MentionFieldInput
          aria-label="Message"
          style={{ display: "block", font: "16px/24px sans-serif", padding: 12, width: 320 }}
        />
        <MentionFieldPopover style={{ width: 180 }}>
          <ListBox aria-label="Teammates">
            <ListBoxOption value="Aisha">Aisha</ListBoxOption>
            <ListBoxOption value="Diego">Diego</ListBoxOption>
          </ListBox>
        </MentionFieldPopover>
      </MentionField>,
    );
    const input = page.getByLabelText("Message", { exact: true }).element() as HTMLTextAreaElement;

    await act(async () => userEvent.click(input));
    await act(async () => userEvent.keyboard("a"));
    const firstMention = page.getByRole("option", { name: "Aisha" }).element();
    await vi.waitFor(() => expect(firstMention.hasAttribute("data-active")).toBe(true));
    await act(async () => new Promise((resolve) => setTimeout(resolve, 100)));

    expect(input.getAttribute("aria-activedescendant")).toBe(firstMention.id);
    expect(firstMention.hasAttribute("data-active")).toBe(true);
    unmount();
  });

  it("positions suggestions at an earlier caret and retains textarea focus after insertion", async () => {
    const { unmount } = render(
      <MentionField as="div" defaultValue="Ask @Mi, then review the draft">
        <Label>Message</Label>
        <MentionFieldInput
          style={{ display: "block", font: "16px/24px sans-serif", padding: 12, width: 320 }}
        />
        <MentionFieldPopover style={{ width: 180 }}>
          <ListBox aria-label="Teammates">
            <ListBoxOption value="Mina">Mina</ListBoxOption>
            <ListBoxOption value="Misha">Misha</ListBoxOption>
          </ListBox>
        </MentionFieldPopover>
      </MentionField>,
    );
    const input = page.getByLabelText("Message", { exact: true }).element() as HTMLTextAreaElement;
    const listBox = page.getByRole("listbox", { name: "Teammates" });

    await act(async () => userEvent.click(input));
    act(() => {
      input.setSelectionRange(7, 7);
      input.dispatchEvent(new KeyboardEvent("keyup", { bubbles: true, key: "ArrowLeft" }));
    });
    await vi.waitFor(() =>
      expect(listBox.element().parentElement?.matches(":popover-open")).toBe(true),
    );

    const popover = listBox.element().parentElement!;
    const inputRect = input.getBoundingClientRect();
    const popoverRect = popover.getBoundingClientRect();
    expect(popoverRect.left).toBeGreaterThanOrEqual(inputRect.left);
    expect(popoverRect.top).toBeGreaterThan(inputRect.top);
    expect(popoverRect.top).toBeLessThan(inputRect.bottom);
    expect(document.activeElement).toBe(input);
    expect(input.getAttribute("aria-activedescendant")).toBe(
      page.getByRole("option", { name: "Mina" }).element().id,
    );

    await act(async () => userEvent.keyboard("{Enter}"));

    expect(input.value).toBe("Ask @Mina, then review the draft");
    expect(input.selectionStart).toBe(9);
    expect(document.activeElement).toBe(input);
    expect(popover.matches(":popover-open")).toBe(false);
    unmount();
  });

  it.each(["Tab", "click", "stay"] as const)(
    "honors focus after %s while a controlled replacement is pending",
    async (action) => {
      const accept = vi.fn();
      function Field({ value }: { value: string }) {
        return (
          <>
            <MentionField value={value} onChange={accept}>
              <MentionFieldInput aria-label="Message" />
              <MentionFieldPopover>
                <ListBox aria-label="Teammates">
                  <ListBoxOption value="Mina">Mina</ListBoxOption>
                </ListBox>
              </MentionFieldPopover>
            </MentionField>
            <button>Next control</button>
          </>
        );
      }
      const initial = "Ask @Mi, then review the draft";
      const replacement = "Ask @Mina, then review the draft";
      const { rerender, unmount } = render(<Field value={initial} />);
      const input = page.getByRole("textbox", { name: "Message" });
      const next = page.getByRole("button", { name: "Next control" });
      await userEvent.tab();
      await expect.element(input).toHaveFocus();
      await userEvent.keyboard("{Home}" + "{ArrowRight}".repeat(7));
      await expect.element(page.getByRole("option", { name: "Mina" })).toBeVisible();
      await expectNoAxeViolations(document.body, "mention suggestions before deferred acceptance");
      await userEvent.keyboard("{Enter}");
      expect(accept).toHaveBeenCalledWith(replacement);
      await expect.element(input).toHaveValue(initial);
      await expect.element(input).toHaveFocus();

      if (action === "Tab") await userEvent.tab();
      if (action === "click") await next.click();
      if (action !== "stay") await expect.element(next).toHaveFocus();

      rerender(<Field value={replacement} />);
      await expect.element(input).toHaveValue(replacement);
      if (action === "stay") {
        await expect.element(input).toHaveFocus();
        expect((input.element() as HTMLTextAreaElement).selectionStart).toBe(9);
      } else {
        expect(document.activeElement).toBe(next.element());
      }
      await expect
        .element(page.getByRole("listbox", { name: "Teammates" }))
        .not.toBeInTheDocument();
      unmount();
    },
  );
});
