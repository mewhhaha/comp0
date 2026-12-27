import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useControllableState } from "@comp0/core";
import { type RootProps, rootElement } from "../internal/polymorphic.js";
import {
  findFilterItem,
  isFilterGroup,
  newCondition,
  nextFilterId,
  removeFilterItem,
  updateFilterItem,
  type FilterField,
  type FilterGroup,
  type FilterItem,
} from "./filter-builder-model.js";
import { FilterBuilderContext } from "./filter-builder-shared.js";

const emptyFilter: FilterGroup = { id: "root", match: "all", items: [] };

/** The conditions of a filter, top to bottom. */
function conditionIds(item: FilterItem): string[] {
  return isFilterGroup(item) ? item.items.flatMap(conditionIds) : [item.id];
}

export type FilterBuilderProps = RootProps<{
  children?: ReactNode | undefined;
  value?: FilterGroup | undefined;
  /** Defaults to a group that matches all of nothing, which lets everything through. */
  defaultValue?: FilterGroup | undefined;
  /** Receives the whole filter after every edit. Unchanged groups keep their identity. */
  onChange?: ((value: FilterGroup) => void) | undefined;
  /** What people can filter by. */
  fields: readonly FilterField[];
  disabled?: boolean | undefined;
}>;

/**
 * Conditions such as "status is open", joined by "and" or "or" in groups that nest. It owns
 * the filter as plain data: read it with `matchesFilter`, or send it to your server.
 */
export function FilterBuilder({
  as,
  children,
  value,
  defaultValue = emptyFilter,
  onChange,
  fields,
  disabled = false,
  ...props
}: FilterBuilderProps) {
  const [filter, setFilter] = useControllableState({ value, defaultValue, onChange });
  const elements = useRef(new Map<string, HTMLElement>());
  const focusNext = useRef<{ id: string; part: string } | null>(null);

  useLayoutEffect(() => {
    const target = focusNext.current;
    if (!target) return;
    focusNext.current = null;
    const element = elements.current.get(target.id);
    const part = element?.querySelector<HTMLElement>(`[data-comp0=${target.part}]`);
    (part ?? element)?.focus();
  }, [filter]);

  const context = {
    filter,
    fields,
    disabled,
    update(id: string, change: (item: FilterItem) => FilterItem) {
      // A removal the owner turned down must not move focus after this edit.
      focusNext.current = null;
      setFilter((current) => updateFilterItem(current, id, change));
    },
    remove(id: string) {
      const item = findFilterItem(filter, id);
      const next = removeFilterItem(filter, id);
      if (!item || next === filter) return;
      const before = conditionIds(filter);
      const left = new Set(conditionIds(next));
      const position = before.indexOf(conditionIds(item)[0] ?? id);
      const following = before.slice(position).find((other) => left.has(other));
      const preceding = before.slice(0, position).filter((other) => left.has(other));
      const neighbor = following ?? preceding.at(-1);
      focusNext.current = { id: next.id, part: "filter-builder-add-condition" };
      if (neighbor) focusNext.current = { id: neighbor, part: "filter-builder-remove" };
      setFilter(next);
    },
    add(groupId: string, kind: "condition" | "group") {
      const id = nextFilterId(filter);
      let item: FilterItem = newCondition(id, fields[0]);
      if (kind === "group") {
        const inner = nextFilterId(filter, [id]);
        item = { id, match: "any", items: [newCondition(inner, fields[0])] };
      }
      focusNext.current = { id, part: "filter-builder-field" };
      setFilter(
        updateFilterItem(filter, groupId, (group) =>
          isFilterGroup(group) ? { ...group, items: [...group.items, item] } : group,
        ),
      );
    },
    register(id: string, element: HTMLElement) {
      elements.current.set(id, element);
      return () => {
        if (elements.current.get(id) === element) elements.current.delete(id);
      };
    },
  };

  const Root = rootElement(as);
  return (
    <FilterBuilderContext value={context}>
      <Root data-comp0="filter-builder" {...props}>
        {children}
      </Root>
    </FilterBuilderContext>
  );
}
