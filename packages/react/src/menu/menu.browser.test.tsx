import { page, userEvent } from "vitest/browser";
import { describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.js";
import { render } from "../../test/render.js";
import { Menu, MenuItem, MenuList, MenuPopover, MenuSeparator, MenuTrigger } from "../index.js";

describe("menu browser accessibility", () => {
  it("allows arrow focus on a disabled command without invoking it", async () => {
    const invoke = vi.fn();
    const { unmount } = render(
      <Menu>
        <MenuTrigger>Actions</MenuTrigger>
        <MenuPopover>
          <MenuList>
            <MenuItem>Duplicate</MenuItem>
            <MenuItem as="button" disabled onClick={invoke}>
              Rename
            </MenuItem>
            <MenuItem>Archive</MenuItem>
            <Menu>
              <MenuTrigger as="button" disabled>
                Share
              </MenuTrigger>
              <MenuPopover>
                <MenuList>
                  <MenuItem>Email</MenuItem>
                </MenuList>
              </MenuPopover>
            </Menu>
          </MenuList>
        </MenuPopover>
      </Menu>,
    );
    const opener = page.getByRole("button", { name: "Actions" });
    await opener.click();
    await expect.element(page.getByRole("menuitem", { name: "Duplicate" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    const rename = page.getByRole("menuitem", { name: "Rename" });
    await expect.element(rename).toHaveFocus();
    await expect.element(rename).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Enter} ");
    expect(invoke).not.toHaveBeenCalled();
    await expect.element(rename).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(page.getByRole("menuitem", { name: "Archive" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    const share = page.getByRole("menuitem", { name: "Share" });
    await expect.element(share).toHaveFocus();
    await expect.element(share).toHaveAttribute("aria-disabled", "true");
    await expectNoAxeViolations(document.body, "menu with disabled commands");
    await userEvent.keyboard("{ArrowRight}{Enter}");
    await expect.element(share).toHaveAttribute("aria-expanded", "false");
    await expectNoAxeViolations(document.body, "disabled submenu trigger after activation");
    await userEvent.keyboard("{Escape}");
    await expect.element(opener).toHaveFocus();
    unmount();
  });

  it("has no axe violations with a menu and its submenu open", async () => {
    const { container, unmount } = render(
      <Menu>
        <MenuTrigger>Actions</MenuTrigger>
        <MenuPopover>
          <MenuList aria-label="Actions">
            <MenuItem value="rename">Rename</MenuItem>
            <MenuSeparator />
            <Menu>
              <MenuTrigger>Share to</MenuTrigger>
              <MenuPopover>
                <MenuList aria-label="Share to">
                  <MenuItem value="email">Email</MenuItem>
                  <MenuItem value="link">Copy link</MenuItem>
                </MenuList>
              </MenuPopover>
            </Menu>
          </MenuList>
        </MenuPopover>
      </Menu>,
    );
    const trigger = container.querySelector<HTMLElement>("button")!;

    await userEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    await expectNoAxeViolations(document.body, "open menu");

    await userEvent.keyboard("{ArrowDown}{ArrowRight}");
    const submenu = container.querySelector<HTMLElement>("[role='menuitem'][aria-haspopup='menu']");
    expect(submenu?.getAttribute("aria-expanded")).toBe("true");
    await expectNoAxeViolations(document.body, "open submenu");
    unmount();
  });
});
