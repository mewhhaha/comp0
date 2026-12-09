import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { expectNoAxeViolations } from "../test/axe.js";
import { cleanupRoots, render } from "../test/render.js";
import {
  Button,
  Checkbox,
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxPopover,
  Dialog,
  DialogContent,
  DialogTrigger,
  FieldError,
  Label,
  Menu,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  Select,
  SelectOption,
  SelectPopover,
  SelectTrigger,
  SelectValue,
} from "@comp0/react";

describe("interactive accessibility regressions", () => {
  afterEach(cleanupRoots);

  it("detects a button with no accessible name through the same axe assertion", async () => {
    const { container } = render(<Button id="nameless-control" />);
    await expect(expectNoAxeViolations(container, "negative control")).rejects.toThrow(
      /button-name at .*#nameless-control/,
    );
  });

  it("dismisses nested modal dialogs one layer at a time and restores each opener", async () => {
    render(
      <>
        <Dialog>
          <DialogTrigger>Open settings</DialogTrigger>
          <DialogContent aria-label="Settings">
            <Dialog>
              <DialogTrigger>Review changes</DialogTrigger>
              <DialogContent aria-label="Review">
                <Button>Save</Button>
                <Button disabled>Unavailable</Button>
                <Button>Cancel</Button>
              </DialogContent>
            </Dialog>
          </DialogContent>
        </Dialog>
        <Button>After settings</Button>
      </>,
    );
    const opener = page.getByRole("button", { name: "Open settings" });
    const settings = page.getByRole("dialog", { name: "Settings" });
    const review = page.getByRole("dialog", { name: "Review" });
    const reviewOpener = page.getByRole("button", { name: "Review changes" });

    await expect.element(opener).toHaveAttribute("aria-expanded", "false");
    await expect.element(settings).not.toBeInTheDocument();
    await expectNoAxeViolations(document.body, "closed dialogs");
    await userEvent.tab();
    await expect.element(opener).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect.element(settings).toHaveAttribute("aria-modal", "true");
    await expect.element(reviewOpener).toHaveFocus();
    await expectNoAxeViolations(document.body, "settings open");

    await userEvent.keyboard("{Enter}");
    await expect.element(review).toHaveAttribute("aria-modal", "true");
    const save = review.getByRole("button", { name: "Save" });
    const cancel = review.getByRole("button", { name: "Cancel" });
    await expect.element(save).toHaveFocus();
    await userEvent.tab();
    await expect.element(cancel).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect.element(save).toHaveFocus();
    await expectNoAxeViolations(document.body, "nested dialog open");

    await userEvent.keyboard("{Escape}");
    await expect.element(review).not.toBeInTheDocument();
    await expect.element(settings).toBeVisible();
    await expect.element(reviewOpener).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect.element(settings).not.toBeInTheDocument();
    await expect.element(opener).toHaveFocus();
    await userEvent.tab();
    await expect.element(page.getByRole("button", { name: "After settings" })).toHaveFocus();
  });

  it("moves Select focus independently of selection, skips disabled options, and cancels without committing", async () => {
    render(
      <>
        <Select as="div" defaultValue="free">
          <Label>Plan</Label>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectPopover>
            <SelectOption value="free">Free</SelectOption>
            <SelectOption value="legacy" disabled>
              Legacy
            </SelectOption>
            <SelectOption value="pro">Pro</SelectOption>
          </SelectPopover>
        </Select>
        <Button>After plan</Button>
      </>,
    );
    const trigger = page.getByRole("button", { name: "Plan Free" });
    const list = page.getByRole("listbox", { name: "Plan" });
    await expect.element(list).not.toBeInTheDocument();
    await expect.element(trigger).toHaveAttribute("aria-expanded", "false");
    await expectNoAxeViolations(document.body, "closed Select");
    await userEvent.tab();
    await expect.element(trigger).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");

    const free = list.getByRole("option", { name: "Free" });
    const pro = list.getByRole("option", { name: "Pro" });
    await expect.element(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger.element().getAttribute("aria-controls")).toBe(list.element().id);
    await expect.element(free).toHaveFocus();
    await expect
      .element(list.getByRole("option", { name: "Legacy" }))
      .toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(pro).toHaveFocus();
    await expect.element(free).toHaveAttribute("aria-selected", "true");
    await expect.element(pro).toHaveAttribute("aria-selected", "false");
    await expectNoAxeViolations(document.body, "Select open with an unselected option focused");

    await userEvent.keyboard("{Escape}");
    await expect.element(list).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}{End}{Enter}");
    const committed = page.getByRole("button", { name: "Plan Pro" });
    await expect.element(committed).toHaveFocus();
    await expect.element(committed).toHaveAttribute("aria-expanded", "false");
    await userEvent.tab();
    await expect.element(page.getByRole("button", { name: "After plan" })).toHaveFocus();
  });

  it("audits Combobox validation, filtered results, active descendant, Escape and Tab exit", async () => {
    function Fixture() {
      const [value, setValue] = useState("");
      return (
        <>
          <Combobox value={value} onChange={setValue} invalid={!value} required>
            <Label>City</Label>
            <ComboboxInput />
            <FieldError>Choose a city from the list.</FieldError>
            <ComboboxPopover>
              <ComboboxOption value="rome">Rome</ComboboxOption>
              <ComboboxOption value="paris" disabled>
                Paris
              </ComboboxOption>
              <ComboboxOption value="porto">Porto</ComboboxOption>
            </ComboboxPopover>
          </Combobox>
          <Button>After city</Button>
        </>
      );
    }
    render(<Fixture />);
    const input = page.getByRole("combobox", { name: "City" });
    const list = page.getByRole("listbox", { name: "City" });
    await expect.element(list).not.toBeInTheDocument();
    await expect.element(input).toHaveAttribute("aria-invalid", "true");
    await expect.element(input).toBeRequired();
    await expect.element(input).toHaveAccessibleDescription("Choose a city from the list.");
    await expectNoAxeViolations(document.body, "closed, invalid Combobox");

    await userEvent.tab();
    await expect.element(input).toHaveFocus();
    await userEvent.keyboard("p{ArrowDown}");
    const porto = list.getByRole("option", { name: "Porto" });
    await expect.element(input).toHaveAttribute("aria-expanded", "true");
    await expect.element(list.getByRole("option", { name: "Rome" })).not.toBeInTheDocument();
    await expect
      .element(list.getByRole("option", { name: "Paris" }))
      .toHaveAttribute("aria-disabled", "true");
    await expect.element(porto).toBeVisible();
    expect(input.element().getAttribute("aria-controls")).toBe(list.element().id);
    await expect.element(input).toHaveAttribute("aria-activedescendant", porto.element().id);
    await expect.element(input).toHaveFocus();
    await expectNoAxeViolations(document.body, "filtered Combobox with active descendant");

    await userEvent.keyboard("{Escape}");
    await expect.element(list).not.toBeInTheDocument();
    await expect.element(input).not.toHaveAttribute("aria-activedescendant");
    await expect.element(input).toHaveFocus();
    await expect.element(input).toHaveValue("p");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect.element(input).toHaveValue("Porto");
    await expect.element(input).not.toHaveAttribute("aria-invalid");
    await expect.element(input).not.toHaveAccessibleDescription();
    await expectNoAxeViolations(document.body, "Combobox after validation clears");

    await userEvent.keyboard("{ArrowDown}");
    await expect.element(list).toBeVisible();
    await userEvent.tab();
    await expect.element(page.getByRole("button", { name: "After city" })).toHaveFocus();
    await expect.element(input).toHaveAttribute("aria-expanded", "false");
    await expect.element(list).not.toBeInTheDocument();
    await expect.element(input).toHaveValue("Porto");
  });

  it("returns focus from a submenu with Escape and exits the parent menu with Tab", async () => {
    const useCommand = vi.fn();
    render(
      <>
        <Menu>
          <MenuTrigger>Actions</MenuTrigger>
          <MenuPopover>
            <MenuList>
              <MenuItem onClick={useCommand}>Rename</MenuItem>
              <Menu>
                <MenuTrigger>Share</MenuTrigger>
                <MenuPopover>
                  <MenuList>
                    <MenuItem onClick={useCommand}>Email</MenuItem>
                  </MenuList>
                </MenuPopover>
              </Menu>
            </MenuList>
          </MenuPopover>
        </Menu>
        <Button>After actions</Button>
      </>,
    );
    const trigger = page.getByRole("button", { name: "Actions" });
    const menu = page.getByRole("menu", { name: "Actions" });
    const submenu = page.getByRole("menu", { name: "Share" });
    await expect.element(menu).not.toBeInTheDocument();
    await expect.element(trigger).toHaveAttribute("aria-expanded", "false");
    await expectNoAxeViolations(document.body, "closed menu");
    await userEvent.tab();
    await expect.element(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect.element(menu.getByRole("menuitem", { name: "Rename" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}{ArrowRight}");
    await expect.element(submenu.getByRole("menuitem", { name: "Email" })).toHaveFocus();
    const share = menu.getByRole("menuitem", { name: "Share" });
    await expect.element(share).toHaveAttribute("aria-expanded", "true");
    expect(share.element().getAttribute("aria-controls")).toBe(submenu.element().id);
    await expectNoAxeViolations(document.body, "parent menu and keyboard-opened submenu");

    await userEvent.keyboard("{Escape}");
    await expect.element(submenu).not.toBeInTheDocument();
    await expect.element(share).toHaveAttribute("aria-expanded", "false");
    await expect.element(menu).toBeVisible();
    await expect.element(share).toHaveFocus();
    await userEvent.tab();
    await expect.element(page.getByRole("button", { name: "After actions" })).toHaveFocus();
    await expect.element(menu).not.toBeInTheDocument();
    await expect.element(trigger).toHaveAttribute("aria-expanded", "false");
    expect(useCommand).not.toHaveBeenCalled();
  });

  it("exposes a consumer-stylable focus-visible hook and a keyboard-updated checkbox state", async () => {
    render(
      <>
        <Checkbox data-testid="updates-label">Send updates</Checkbox>
        <Checkbox disabled>Send offers</Checkbox>
        <Button>Continue</Button>
      </>,
    );
    const checkbox = page.getByRole("checkbox", { name: "Send updates" });
    const label = page.getByTestId("updates-label");
    await expect.element(checkbox).not.toBeChecked();
    await userEvent.click(label);
    await expect.element(checkbox).toBeChecked();
    await expect.element(label).not.toHaveAttribute("data-focus-visible");

    await userEvent.tab();
    await expect.element(page.getByRole("checkbox", { name: "Send offers" })).toBeDisabled();
    await expect.element(page.getByRole("button", { name: "Continue" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect.element(checkbox).toHaveFocus();
    await expect.element(label).toHaveAttribute("data-focus-visible");
    await expectNoAxeViolations(document.body, "keyboard-focused, checked Checkbox");
    await userEvent.keyboard(" ");
    await expect.element(checkbox).not.toBeChecked();
    await userEvent.tab();
    await expect.element(label).not.toHaveAttribute("data-focus-visible");
  });
});
