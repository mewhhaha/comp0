import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { expectNoAxeViolations } from "../test/axe.js";
import { cleanupRoots, render } from "../test/render.js";
import {
  Checkbox,
  CheckboxGroup,
  Composer,
  ComposerInput,
  ComposerSend,
  ComposerStop,
  DatePicker,
  DatePickerTrigger,
  DateRangePicker,
  DateRangePickerTrigger,
  GridList,
  GridListItem,
  Label,
  ListBox,
  ListBoxOption,
  MentionField,
  MentionFieldInput,
  MentionFieldPopover,
  NumberField,
  NumberFieldInput,
  NumberFieldIncrement,
  NumberFieldDecrement,
  Pagination,
  PaginationPage,
  PaginationNext,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Tree,
  TreeItem,
  TreeGroup,
} from "@comp0/react";

afterEach(cleanupRoots);

function Mention({ reject }: { reject?: boolean }) {
  const [value, setValue] = useState("");
  return (
    <MentionField
      value={value}
      onChange={(next) => {
        if (!reject || next !== "@Alpha ") setValue(next);
      }}
      filter={(name, query) => name.toLowerCase().startsWith(query.toLowerCase())}
    >
      <MentionFieldInput aria-label="Message" />
      <MentionFieldPopover>
        <ListBox aria-label="People">
          <ListBoxOption value="Alpha">Alpha</ListBoxOption>
          <ListBoxOption value="Bravo">Bravo</ListBoxOption>
        </ListBox>
      </MentionFieldPopover>
    </MentionField>
  );
}

describe("dynamic accessibility regressions", () => {
  it("blocks native submission for an empty required checkbox group and skips disabled members", async () => {
    let submitted = false;
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submitted = true;
        }}
      >
        <CheckboxGroup required name="choices">
          <legend>Choices</legend>
          <Checkbox value="disabled" disabled>
            Unavailable
          </Checkbox>
          <Checkbox value="a">Choice A</Checkbox>
        </CheckboxGroup>
        <button>Continue</button>
      </form>,
    );
    await page.getByRole("button", { name: "Continue" }).click();
    expect(submitted).toBe(false);
    const choice = page.getByRole("checkbox", { name: "Choice A" });
    await expect.element(choice).toHaveFocus();
    await userEvent.keyboard(" ");
    await page.getByRole("button", { name: "Continue" }).click();
    expect(submitted).toBe(true);
  });
  it("continues typing after an unmatched leading mention followed by whitespace", async () => {
    render(<Mention />);
    const input = page.getByRole("textbox", { name: "Message" });
    await input.click();
    await userEvent.keyboard("@zz{Enter}next");
    await expect.element(input).toHaveValue("@zz\nnext");
    await userEvent.keyboard("{Control>}a{/Control}@zz next");
    await expect.element(input).toHaveValue("@zz next");
  });

  it("recovers autocomplete after a controlled mention insertion is rejected", async () => {
    render(<Mention reject />);
    const input = page.getByRole("textbox", { name: "Message" });
    await input.click();
    await userEvent.keyboard("@a{ArrowDown}{Enter}");
    await expect.element(input).toHaveValue("@a");
    await userEvent.keyboard("{Control>}a{/Control}@b");
    await expect.element(page.getByRole("option", { name: "Bravo" })).toBeVisible();
    await expectNoAxeViolations(document.body, "recovered mention suggestions");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect.element(input).toHaveValue("@Bravo ");
  });

  it("announces committed custom number text instead of the prior value", async () => {
    function Field() {
      const [value, setValue] = useState(2);
      return (
        <NumberField value={value} onChange={setValue}>
          <Label>Tickets</Label>
          <NumberFieldInput aria-valuetext={`${value} tickets`} />
          <NumberFieldIncrement tabIndex={0} aria-label="Increase tickets">
            +
          </NumberFieldIncrement>
          <NumberFieldDecrement tabIndex={0} aria-label="Decrease tickets">
            -
          </NumberFieldDecrement>
        </NumberField>
      );
    }
    render(<Field />);
    await page.getByRole("spinbutton", { name: "Tickets" }).click();
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect.element(page.getByRole("status")).toHaveTextContent("3 tickets");
    await expectNoAxeViolations(document.body, "committed number text");
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect.element(page.getByRole("status")).toHaveTextContent("2 tickets");
  });

  it("moves focus to the current page when Next disables itself", async () => {
    render(
      <Pagination defaultValue={1} totalPages={2}>
        <PaginationPage value={1}>1</PaginationPage>
        <PaginationPage value={2}>2</PaginationPage>
        <PaginationNext>Next</PaginationNext>
      </Pagination>,
    );
    await page.getByRole("button", { name: "Page 1" }).click();
    await userEvent.tab();
    await userEvent.tab();
    await expect.element(page.getByRole("button", { name: "Next page" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect.element(page.getByRole("button", { name: "Page 2" })).toHaveFocus();
    await expectNoAxeViolations(document.body, "last page after Next");
  });

  it("restores focus to a surviving tree ancestor after external collapse", async () => {
    const tree = (open: boolean) => (
      <>
        <Tree aria-label="Files" open={open ? ["folder"] : []}>
          <TreeItem value="folder" textValue="Folder">
            <span>Folder</span>
            <TreeGroup>
              <TreeItem value="child">Child</TreeItem>
            </TreeGroup>
          </TreeItem>
          <TreeItem value="other">Other</TreeItem>
        </Tree>
        <button>Outside</button>
      </>
    );
    const { rerender } = render(tree(true));
    const folder = page.getByRole("treeitem", { name: "Folder", exact: true });
    const child = page.getByRole("treeitem", { name: "Child", exact: true });
    await userEvent.tab();
    await expect.element(folder).toHaveFocus();
    await expect.element(folder).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(child).toHaveFocus();
    await expectNoAxeViolations(document.body, "expanded tree");
    rerender(tree(false));
    await expect.element(folder).toHaveFocus();
    await expect.element(folder).toHaveAttribute("aria-expanded", "false");
    await expect.element(child).not.toBeInTheDocument();
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(page.getByRole("treeitem", { name: "Other" })).toHaveFocus();
    await page.getByRole("button", { name: "Outside" }).click();
    rerender(tree(true));
    await expect.element(page.getByRole("button", { name: "Outside" })).toHaveFocus();
  });

  it.each(["removed", "disabled"] as const)(
    "recovers a focused grid row that is %s",
    async (mode) => {
      const grid = (state: string) => (
        <GridList aria-label="Queue">
          <GridListItem value="a">Alpha</GridListItem>
          {state !== "removed" && (
            <GridListItem value="b" disabled={state === "disabled"}>
              Bravo
            </GridListItem>
          )}
          <GridListItem value="c">Charlie</GridListItem>
        </GridList>
      );
      const { rerender } = render(grid("initial"));
      await page.getByRole("row", { name: "Alpha" }).click();
      await userEvent.keyboard("{ArrowDown}");
      await expect.element(page.getByRole("row", { name: "Bravo" })).toHaveFocus();
      rerender(grid(mode));
      await expect.element(page.getByRole("row", { name: "Charlie" })).toHaveFocus();
      await userEvent.keyboard("{ArrowUp}");
      await expect.element(page.getByRole("row", { name: "Alpha" })).toHaveFocus();
    },
  );

  it("restores keyboard focus after an app closes a tab and selects its neighbor", async () => {
    const tabs = (removed: boolean) => (
      <Tabs value={removed ? "c" : "b"}>
        <TabList aria-label="Workspaces">
          <Tab value="a">Alpha</Tab>
          {!removed && <Tab value="b">Bravo</Tab>}
          <Tab value="c">Charlie</Tab>
        </TabList>
        <TabPanel value="a">A panel</TabPanel>
        {!removed && <TabPanel value="b">B panel</TabPanel>}
        <TabPanel value="c">C panel</TabPanel>
      </Tabs>
    );
    const { rerender } = render(tabs(false));
    await page.getByRole("tab", { name: "Bravo" }).click();
    rerender(tabs(true));
    await expect.element(page.getByRole("tab", { name: "Charlie" })).toHaveFocus();
  });

  it("returns focus to Message after automatic completion removes focused Stop", async () => {
    const composer = (generating: boolean) => (
      <>
        <Composer generating={generating}>
          <ComposerInput aria-label="Message" />
          <ComposerSend>Send</ComposerSend>
          <ComposerStop>Stop</ComposerStop>
        </Composer>
        <button>Outside</button>
      </>
    );
    const { rerender } = render(composer(true));
    await page.getByRole("textbox", { name: "Message" }).click();
    await userEvent.tab();
    await expect.element(page.getByRole("button", { name: "Stop" })).toHaveFocus();
    await expectNoAxeViolations(document.body, "generating composer");
    rerender(composer(false));
    await expect.element(page.getByRole("textbox", { name: "Message" })).toHaveFocus();
    await page.getByRole("button", { name: "Outside" }).click();
    rerender(composer(true));
    rerender(composer(false));
    await expect.element(page.getByRole("button", { name: "Outside" })).toHaveFocus();
  });

  it("keeps visible date trigger text, explicit labels, and icon-only defaults", async () => {
    render(
      <>
        <DatePicker>
          <DatePickerTrigger>
            <span>Calendar date</span>
          </DatePickerTrigger>
        </DatePicker>
        <DateRangePicker>
          <DateRangePickerTrigger>Calendar</DateRangePickerTrigger>
        </DateRangePicker>
        <DatePicker>
          <DatePickerTrigger aria-label="Explicit" />
        </DatePicker>
        <DateRangePicker>
          <DateRangePickerTrigger>
            <span aria-hidden="true">Icon</span>
          </DateRangePickerTrigger>
        </DateRangePicker>
      </>,
    );
    for (const name of ["Calendar date", "Calendar", "Explicit", "Choose dates"]) {
      await expect.element(page.getByRole("button", { name, exact: true })).toBeVisible();
    }
  });
});
