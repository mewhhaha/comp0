import { describe, expect, it, vi } from "vitest";
import { setup, within } from "../../test/render.js";
import {
  FilterBuilder,
  FilterBuilderAddCondition,
  FilterBuilderAddGroup,
  FilterBuilderCondition,
  FilterBuilderField,
  FilterBuilderGroup,
  FilterBuilderItems,
  FilterBuilderMatch,
  FilterBuilderOperator,
  FilterBuilderRemove,
  FilterBuilderValue,
  isFilterGroup,
  type FilterField,
  type FilterGroup,
} from "./index.js";

const fields: FilterField[] = [
  {
    value: "status",
    label: "Status",
    operators: [
      { value: "is", label: "is" },
      { value: "empty", label: "is empty", takesValue: false },
    ],
    options: [
      { value: "open", label: "Open" },
      { value: "done", label: "Done" },
    ],
  },
  { value: "votes", label: "Votes", operators: [{ value: "over", label: "over" }], type: "number" },
];

const filter: FilterGroup = {
  id: "root",
  match: "all",
  items: [
    { id: "a", field: "status", operator: "is", value: "open" },
    { id: "b", field: "votes", operator: "over", value: "3" },
  ],
};

function Group({ value }: { value?: string }) {
  return (
    <FilterBuilderGroup value={value} aria-label={value ? undefined : "Issues"}>
      <FilterBuilderMatch />
      <FilterBuilderItems>
        {(item) => {
          if (isFilterGroup(item)) return <Group value={item.id} />;
          return (
            <FilterBuilderCondition value={item.id}>
              <FilterBuilderField />
              <FilterBuilderOperator />
              <FilterBuilderValue />
              <FilterBuilderRemove>Remove</FilterBuilderRemove>
            </FilterBuilderCondition>
          );
        }}
      </FilterBuilderItems>
      <FilterBuilderAddCondition>Add condition</FilterBuilderAddCondition>
      <FilterBuilderAddGroup>Add group</FilterBuilderAddGroup>
    </FilterBuilderGroup>
  );
}

type FixtureProps = {
  value?: FilterGroup;
  defaultValue?: FilterGroup;
  onChange?: (value: FilterGroup) => void;
  disabled?: boolean;
};

function Fixture(props: FixtureProps) {
  return (
    <FilterBuilder fields={fields} defaultValue={filter} {...props}>
      <Group />
    </FilterBuilder>
  );
}

describe("filter builder composition", () => {
  it("names every group and condition, and picks the control for each value", () => {
    const { getByRole } = setup(<Fixture />);
    const first = within(getByRole("group", { name: "Condition 1" }));
    const second = within(getByRole("group", { name: "Condition 2" }));
    expect(getByRole("group", { name: "Issues" })).toBeTruthy();
    expect(first.getByRole("combobox", { name: "Value" })).toHaveProperty("value", "open");
    expect(second.getByRole("spinbutton", { name: "Value" })).toHaveProperty("value", "3");
  });

  it("reports the whole filter after each edit", async () => {
    const onChange = vi.fn();
    const { getByRole, user } = setup(<Fixture onChange={onChange} />);
    const first = within(getByRole("group", { name: "Condition 1" }));
    await user.selectOptions(first.getByRole("combobox", { name: "Value" }), "done");
    expect(onChange.mock.lastCall![0].items[0].value).toBe("done");
    expect(onChange.mock.lastCall![0].items[1]).toBe(filter.items[1]);
    await user.selectOptions(first.getByRole("combobox", { name: "Operator" }), "empty");
    expect(first.queryByRole("combobox", { name: "Value" })).toBeNull();
    await user.selectOptions(first.getByRole("combobox", { name: "Field" }), "votes");
    expect(first.getByRole("spinbutton", { name: "Value" })).toBeTruthy();
    await user.selectOptions(getByRole("combobox", { name: "Match" }), "any");
    expect(onChange.mock.lastCall![0].match).toBe("any");
  });

  it("moves focus to what was added", async () => {
    const { getByRole, user } = setup(<Fixture />);
    await user.click(getByRole("button", { name: "Add condition" }));
    const added = within(getByRole("group", { name: "Condition 3" }));
    expect(document.activeElement).toBe(added.getByRole("combobox", { name: "Field" }));
    await user.click(getByRole("button", { name: "Add group" }));
    const nested = within(getByRole("group", { name: "Group 1" }));
    expect(document.activeElement).toBe(nested.getByRole("combobox", { name: "Field" }));
  });

  it("moves focus to a neighbour after a removal, then to the add button", async () => {
    const { getByRole, getAllByRole, queryAllByRole, user } = setup(<Fixture />);
    await user.click(getAllByRole("button", { name: "Remove" })[1]!);
    expect(document.activeElement).toBe(getByRole("button", { name: "Remove" }));
    await user.keyboard("{Enter}");
    expect(queryAllByRole("button", { name: "Remove" })).toEqual([]);
    expect(document.activeElement).toBe(getByRole("button", { name: "Add condition" }));
  });

  it("leaves focus alone after its owner turned a removal down", async () => {
    let value = filter;
    const onChange = (next: FilterGroup) => {
      if (next.items.length === filter.items.length) value = next;
    };
    const { getByRole, rerender, user } = setup(<Fixture value={value} onChange={onChange} />);
    await user.click(
      within(getByRole("group", { name: "Condition 1" })).getByRole("button", { name: "Remove" }),
    );
    const votes = getByRole("spinbutton", { name: "Value" });
    await user.type(votes, "1");
    rerender(<Fixture value={value} onChange={onChange} />);
    expect(document.activeElement).toBe(votes);
  });

  it("shows a saved field that no longer exists instead of another one", () => {
    const stale = { id: "a", field: "owner", operator: "is", value: "ada" };
    const { getByRole } = setup(<Fixture defaultValue={{ ...filter, items: [stale] }} />);
    expect(getByRole("combobox", { name: "Field" })).toHaveProperty("value", "owner");
    expect(getByRole("combobox", { name: "Operator" })).toHaveProperty("value", "is");
    expect(getByRole("textbox", { name: "Value" })).toHaveProperty("value", "ada");
  });

  it("waits for its owner when controlled, and stops when disabled", async () => {
    const onChange = vi.fn();
    const { getByRole, getAllByRole, rerender, user } = setup(
      <Fixture value={filter} onChange={onChange} />,
    );
    await user.selectOptions(getByRole("combobox", { name: "Match" }), "any");
    expect(onChange).toHaveBeenCalledOnce();
    expect(getByRole("combobox", { name: "Match" })).toHaveProperty("value", "all");
    rerender(<Fixture value={filter} disabled />);
    for (const control of [...getAllByRole("button"), ...getAllByRole("combobox")]) {
      expect(control).toHaveProperty("disabled", true);
    }
  });
});
