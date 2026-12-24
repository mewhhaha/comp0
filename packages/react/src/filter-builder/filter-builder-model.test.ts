import { describe, expect, it } from "vitest";
import {
  matchesFilter,
  nextFilterId,
  removeFilterItem,
  updateFilterItem,
  withField,
  withOperator,
  type FilterField,
  type FilterGroup,
} from "./filter-builder-model.js";

const is = { value: "is", label: "is" };
const empty = { value: "empty", label: "is empty", takesValue: false };
const status: FilterField = {
  value: "status",
  label: "Status",
  operators: [is, empty],
  options: [
    { value: "open", label: "Open" },
    { value: "done", label: "Done" },
  ],
};
const title: FilterField = {
  value: "title",
  label: "Title",
  operators: [{ value: "has", label: "contains" }, is],
};

const condition = (id: string, value: string) => ({ id, field: "status", operator: "is", value });
const nested: FilterGroup = {
  id: "g",
  match: "any",
  items: [condition("b", "1"), condition("c", "2")],
};
const root: FilterGroup = { id: "root", match: "all", items: [condition("a", "0"), nested] };

describe("filter builder model", () => {
  it("joins conditions with and, or, and nesting", () => {
    const passes = (...values: string[]) =>
      matchesFilter(root, ({ value }) => values.includes(value));
    expect(passes("0", "1")).toBe(true);
    expect(passes("0", "2")).toBe(true);
    expect(passes("0")).toBe(false);
    expect(passes("1", "2")).toBe(false);
  });

  it("lets everything through an empty group, whichever way it matches", () => {
    expect(matchesFilter({ id: "r", match: "all", items: [] }, () => false)).toBe(true);
    expect(matchesFilter({ id: "r", match: "any", items: [] }, () => false)).toBe(true);
  });

  it("keeps the identity of what an update did not touch", () => {
    const next = updateFilterItem(root, "a", (item) => ({ ...item, value: "9" }));
    expect(next.items[1]).toBe(nested);
    expect(updateFilterItem(root, "missing", (item) => ({ ...item }))).toBe(root);
  });

  it("removes a nested group with its last condition", () => {
    const one = removeFilterItem(root, "b");
    expect(one.items).toHaveLength(2);
    expect(removeFilterItem(one, "c").items).toEqual([root.items[0]]);
    expect(removeFilterItem(root, "missing")).toBe(root);
  });

  it("finds an unused id at any depth", () => {
    const taken = updateFilterItem(root, "g", (item) => ({
      ...item,
      items: [condition("filter-1", "")],
    }));
    expect(nextFilterId(taken)).toBe("filter-2");
    expect(nextFilterId(taken, ["filter-2"])).toBe("filter-3");
  });

  it("starts the value over with a new field and keeps an operator both fields have", () => {
    const start = condition("a", "done");
    expect(withField(start, title)).toEqual({ id: "a", field: "title", operator: "is", value: "" });
    const contains = { ...withField(start, title), operator: "has", value: "ferry" };
    expect(withField(contains, status)).toMatchObject({ operator: "is", value: "open" });
  });

  it("drops the value for an operator that takes none and gives a default one back", () => {
    const none = withOperator(condition("a", "done"), status, "empty");
    expect(none.value).toBe("");
    expect(withOperator(none, status, "is").value).toBe("open");
  });
});
