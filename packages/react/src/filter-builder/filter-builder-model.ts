/** One row of a filter, such as "status is open". */
export type FilterCondition = {
  id: string;
  field: string;
  operator: string;
  /** What to compare with, or "" for an operator that needs nothing. */
  value: string;
};

/** Conditions and nested groups, joined by "and" (`all`) or "or" (`any`). */
export type FilterGroup = {
  id: string;
  match: "all" | "any";
  items: readonly FilterItem[];
};

export type FilterItem = FilterCondition | FilterGroup;

export type FilterOperator = {
  value: string;
  label: string;
  /** False for an operator such as "is empty", which hides the value. */
  takesValue?: boolean | undefined;
};

/** Something people can filter by, and how. */
export type FilterField = {
  value: string;
  label: string;
  /** The first one is the default. */
  operators: readonly FilterOperator[];
  /** Fixed choices for the value. The first one is the default. */
  options?: readonly { value: string; label: string }[] | undefined;
  /** The input for a value without fixed choices. Defaults to `text`. */
  type?: "text" | "number" | "date" | undefined;
};

export function isFilterGroup(item: FilterItem): item is FilterGroup {
  return "items" in item;
}

/** Whether an item passes a filter. `test` decides one condition; an empty group passes. */
export function matchesFilter(
  group: FilterGroup,
  test: (condition: FilterCondition) => boolean,
): boolean {
  if (group.items.length === 0) return true;
  const passes = (item: FilterItem) =>
    isFilterGroup(item) ? matchesFilter(item, test) : test(item);
  return group.match === "all" ? group.items.every(passes) : group.items.some(passes);
}

export function findFilterItem(root: FilterGroup, id: string): FilterItem | undefined {
  if (root.id === id) return root;
  for (const item of root.items) {
    const found = isFilterGroup(item) ? findFilterItem(item, id) : item;
    if (found?.id === id) return found;
  }
  return undefined;
}

/** Replaces the item with this id; untouched groups keep their identity. */
export function updateFilterItem<TItem extends FilterItem>(
  item: TItem,
  id: string,
  update: (item: FilterItem) => FilterItem,
): TItem {
  if (item.id === id) return update(item) as TItem;
  if (!isFilterGroup(item)) return item;
  const items = item.items.map((child) => updateFilterItem(child, id, update));
  if (items.every((child, index) => child === item.items[index])) return item;
  return { ...item, items };
}

/** Removes an item, and any nested group that has nothing left in it. */
export function removeFilterItem(root: FilterGroup, id: string): FilterGroup {
  const items: FilterItem[] = [];
  for (const item of root.items) {
    if (item.id === id) continue;
    if (!isFilterGroup(item)) {
      items.push(item);
      continue;
    }
    const next = removeFilterItem(item, id);
    if (next === item || next.items.length > 0) items.push(next);
  }
  if (items.length === root.items.length && items.every((item, i) => item === root.items[i])) {
    return root;
  }
  return { ...root, items };
}

/** A new id that nothing in the filter uses. */
export function nextFilterId(root: FilterGroup, taken: readonly string[] = []) {
  let index = 1;
  while (findFilterItem(root, `filter-${index}`) || taken.includes(`filter-${index}`)) index += 1;
  return `filter-${index}`;
}

function defaultValue(field: FilterField | undefined, operator: FilterOperator | undefined) {
  if (operator?.takesValue === false) return "";
  return field?.options?.[0]?.value ?? "";
}

export function newCondition(id: string, field: FilterField | undefined): FilterCondition {
  const operator = field?.operators[0];
  return {
    id,
    field: field?.value ?? "",
    operator: operator?.value ?? "",
    value: defaultValue(field, operator),
  };
}

/** Changes the field. The operator stays when the new field has it; the value starts over. */
export function withField(condition: FilterCondition, field: FilterField): FilterCondition {
  const operator =
    field.operators.find(({ value }) => value === condition.operator) ?? field.operators[0];
  return {
    ...condition,
    field: field.value,
    operator: operator?.value ?? "",
    value: defaultValue(field, operator),
  };
}

/** Changes the operator. The value stays unless the operator takes none, or it had none before. */
export function withOperator(
  condition: FilterCondition,
  field: FilterField | undefined,
  operator: string,
): FilterCondition {
  const next = field?.operators.find(({ value }) => value === operator);
  const previous = field?.operators.find(({ value }) => value === condition.operator);
  let { value } = condition;
  if (next?.takesValue === false || previous?.takesValue === false) {
    value = defaultValue(field, next);
  }
  return { ...condition, operator, value };
}
