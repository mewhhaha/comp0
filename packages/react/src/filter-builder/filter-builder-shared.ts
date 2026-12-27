import { createRequiredContext } from "../internal/context.js";
import type {
  FilterCondition,
  FilterField,
  FilterGroup,
  FilterItem,
} from "./filter-builder-model.js";

type FilterBuilderContextValue = {
  filter: FilterGroup;
  fields: readonly FilterField[];
  disabled: boolean;
  update: (id: string, change: (item: FilterItem) => FilterItem) => void;
  remove: (id: string) => void;
  add: (groupId: string, kind: "condition" | "group") => void;
  /** Registers a rendered group or condition, which focus moves between. */
  register: (id: string, element: HTMLElement) => () => void;
};

export const [FilterBuilderContext, useFilterBuilderContext] =
  createRequiredContext<FilterBuilderContextValue>("FilterBuilder");

/** The group whose items are being rendered. */
export const [FilterGroupContext, useFilterGroupContext, useOptionalFilterGroupContext] =
  createRequiredContext<FilterGroup>("FilterBuilderGroup");

type FilterConditionContextValue = {
  condition: FilterCondition;
  field: FilterField | undefined;
};

export const [FilterConditionContext, useFilterConditionContext, useOptionalConditionContext] =
  createRequiredContext<FilterConditionContextValue>("FilterBuilderCondition");
