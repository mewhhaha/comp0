import { userEvent } from "vitest/browser";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.js";
import { render } from "../../test/render.js";
import { Menu, MenuItem, MenuList, MenuPopover, MenuTrigger, Menubar } from "../index.js";

describe("menubar browser accessibility", () => {
  it.each([
    { dir: "ltr" as const, next: "ArrowRight", back: "ArrowLeft", as: undefined },
    { dir: "rtl" as const, next: "ArrowLeft", back: "ArrowRight", as: "button" as const },
  ])(
    "encounters disabled triggers without activating them in $dir",
    async ({ dir, next, back, as }) => {
      const { container, unmount } = render(
        <>
          <button id="before" type="button">
            Before
          </button>
          <Menubar aria-label="Notes" dir={dir}>
            <Menu id="file">
              <MenuTrigger>File</MenuTrigger>
              <MenuPopover>
                <MenuList>
                  <MenuItem>New</MenuItem>
                </MenuList>
              </MenuPopover>
            </Menu>
            <Menu id="edit">
              <MenuTrigger disabled as={as}>
                Edit
              </MenuTrigger>
              <MenuPopover>
                <MenuList>
                  <MenuItem>Undo</MenuItem>
                </MenuList>
              </MenuPopover>
            </Menu>
            <Menu id="view">
              <MenuTrigger>View</MenuTrigger>
              <MenuPopover>
                <MenuList>
                  <MenuItem>Zoom</MenuItem>
                </MenuList>
              </MenuPopover>
            </Menu>
          </Menubar>
          <button id="after" type="button">
            After
          </button>
        </>,
      );
      const file = container.querySelector<HTMLElement>("#file-trigger")!;
      const edit = container.querySelector<HTMLElement>("#edit-trigger")!;
      const view = container.querySelector<HTMLElement>("#view-trigger")!;
      await userEvent.click(container.querySelector<HTMLElement>("#before")!);
      await userEvent.tab();
      expect(document.activeElement).toBe(file);
      await userEvent.keyboard(`{${next}}`);
      expect(document.activeElement).toBe(edit);
      expect(edit.getAttribute("aria-disabled")).toBe("true");
      for (const key of ["{Enter}", " ", "{ArrowDown}", "{ArrowUp}"]) {
        await userEvent.keyboard(key);
        expect(document.activeElement).toBe(edit);
        expect(edit.getAttribute("aria-expanded")).toBe("false");
      }
      await userEvent.keyboard(`{${next}}`);
      expect(document.activeElement).toBe(view);
      await userEvent.keyboard(`{${next}}`);
      expect(document.activeElement).toBe(file);
      await userEvent.keyboard("{ArrowDown}");
      expect(document.activeElement?.textContent).toBe("New");
      await expectNoAxeViolations(document.body, "open beside a disabled menubar trigger");
      await userEvent.keyboard(`{${next}}`);
      expect(document.activeElement).toBe(edit);
      expect(file.getAttribute("aria-expanded")).toBe("false");
      expect(edit.getAttribute("aria-expanded")).toBe("false");
      await userEvent.tab();
      expect(document.activeElement).toBe(container.querySelector("#after"));
      await userEvent.tab({ shift: true });
      expect(document.activeElement).toBe(edit);
      await userEvent.keyboard(`{${back}}`);
      expect(document.activeElement).toBe(file);
      await userEvent.tab();
      expect(document.activeElement).toBe(container.querySelector("#after"));
      unmount();
    },
  );

  it("has no axe violations with a bar menu open", async () => {
    const { container, unmount } = render(
      <Menubar aria-label="Notes">
        <Menu id="file">
          <MenuTrigger>File</MenuTrigger>
          <MenuPopover>
            <MenuList>
              <MenuItem value="new">New</MenuItem>
              <MenuItem value="open">Open</MenuItem>
            </MenuList>
          </MenuPopover>
        </Menu>
        <Menu id="edit">
          <MenuTrigger>Edit</MenuTrigger>
          <MenuPopover>
            <MenuList>
              <MenuItem value="undo">Undo</MenuItem>
            </MenuList>
          </MenuPopover>
        </Menu>
      </Menubar>,
    );
    await expectNoAxeViolations(container, "closed menubar");

    await userEvent.click(container.querySelector<HTMLElement>("#file-trigger")!);
    expect(container.querySelector("#file-trigger")?.getAttribute("aria-expanded")).toBe("true");
    await expectNoAxeViolations(document.body, "open menubar menu");

    await userEvent.keyboard("{ArrowRight}");
    expect(container.querySelector("#edit-trigger")?.getAttribute("aria-expanded")).toBe("true");
    await expectNoAxeViolations(document.body, "neighbor menubar menu");
    unmount();
  });
});
