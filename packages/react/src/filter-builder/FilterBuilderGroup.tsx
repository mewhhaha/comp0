import { Fragment, type ComponentProps, type ReactNode } from "react";
import { dataAttr, useComposedRefs } from "@comp0/core";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import {
  findFilterItem,
  isFilterGroup,
  type FilterGroup,
  type FilterItem,
} from "./filter-builder-model.js";
import {
  FilterConditionContext,
  FilterGroupContext,
  useFilterBuilderContext,
  useFilterGroupContext,
  useOptionalFilterGroupContext,
} from "./filter-builder-shared.js";

/** "Condition 2" or "Group 2": the item's place among its siblings of the same kind. */
function itemName(parent: FilterGroup | null, item: FilterItem) {
  const group = isFilterGroup(item);
  const siblings = parent?.items.filter((other) => isFilterGroup(other) === group) ?? [];
  const position = siblings.findIndex((other) => other.id === item.id) + 1;
  return `${group ? "Group" : "Condition"} ${Math.max(position, 1)}`;
}

export type FilterBuilderGroupProps = ComponentProps<"div"> &
  AsProp & {
    /** The id of a nested group. Leave it out for the outermost one. */
    value?: string | undefined;
  };

/**
 * One group of conditions. Name the outermost one with `aria-label`; nested groups are
 * called "Group 1" and so on unless you name them.
 */
export function FilterBuilderGroup({
  as,
  value,
  ref,
  "aria-label": ariaLabel,
  ...props
}: FilterBuilderGroupProps) {
  const { filter, register } = useFilterBuilderContext("FilterBuilderGroup");
  const parent = useOptionalFilterGroupContext();
  const group = value === undefined ? filter : findFilterItem(filter, value);
  const id = group?.id;
  const composedRef = useComposedRefs<HTMLDivElement>(ref, (element) => {
    if (element && id !== undefined) return register(id, element);
  });
  if (!group || !isFilterGroup(group)) return null;

  let label = ariaLabel;
  if (label === undefined && props["aria-labelledby"] === undefined) {
    label = group === filter ? "Filter" : itemName(parent, group);
  }

  const Part = partElement(as, "div");
  return (
    <FilterGroupContext value={group}>
      <Part
        data-comp0="filter-builder-group"
        tabIndex={-1}
        {...props}
        ref={composedRef}
        role={props.role ?? "group"}
        aria-label={label}
        data-match={group.match}
        data-nested={dataAttr(group !== filter)}
        data-value={group.id}
      />
    </FilterGroupContext>
  );
}

export type FilterBuilderItemsProps = {
  /** Renders one item. `index` is 0 for the first, which has no "and" or "or" before it. */
  children: (item: FilterItem, index: number, group: FilterGroup) => ReactNode;
};

/** Maps the group's conditions and nested groups. It renders no element of its own. */
export function FilterBuilderItems({ children }: FilterBuilderItemsProps) {
  const group = useFilterGroupContext("FilterBuilderItems");
  return group.items.map((item, index) => (
    <Fragment key={item.id}>{children(item, index, group)}</Fragment>
  ));
}

export type FilterBuilderConditionProps = ComponentProps<"div"> &
  AsProp & {
    /** The condition's id. */
    value: string;
  };

/** One condition. It is called "Condition 1" and so on unless you name it. */
export function FilterBuilderCondition({
  as,
  value,
  ref,
  "aria-label": ariaLabel,
  ...props
}: FilterBuilderConditionProps) {
  const { fields, register } = useFilterBuilderContext("FilterBuilderCondition");
  const group = useFilterGroupContext("FilterBuilderCondition");
  const condition = group.items.find((item) => item.id === value);
  const composedRef = useComposedRefs<HTMLDivElement>(ref, (element) => {
    if (element) return register(value, element);
  });
  if (!condition || isFilterGroup(condition)) return null;

  let label = ariaLabel;
  if (label === undefined && props["aria-labelledby"] === undefined) {
    label = itemName(group, condition);
  }
  const field = fields.find((candidate) => candidate.value === condition.field);

  const Part = partElement(as, "div");
  return (
    <FilterConditionContext value={{ condition, field }}>
      <Part
        data-comp0="filter-builder-condition"
        tabIndex={-1}
        {...props}
        ref={composedRef}
        role={props.role ?? "group"}
        aria-label={label}
        data-value={value}
      />
    </FilterConditionContext>
  );
}
