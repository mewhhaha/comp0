import { type ChangeEvent, type ComponentProps, type ReactNode } from "react";
import { Button, type ButtonProps } from "../button/Button.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import {
  isFilterGroup,
  withField,
  withOperator,
  type FilterCondition,
  type FilterField,
} from "./filter-builder-model.js";
import {
  useFilterBuilderContext,
  useFilterConditionContext,
  useFilterGroupContext,
  useOptionalConditionContext,
} from "./filter-builder-shared.js";

type SelectProps = Omit<ComponentProps<"select">, "value" | "defaultValue" | "multiple">;

export type FilterBuilderMatchProps = Omit<
  ComponentProps<"select">,
  "value" | "defaultValue" | "multiple"
> &
  AsProp;

/**
 * Chooses whether the group needs all of its items or any of them. Pass your own `all` and
 * `any` options to translate them.
 */
export function FilterBuilderMatch({
  as,
  children,
  disabled,
  onChange,
  ...props
}: FilterBuilderMatchProps) {
  const builder = useFilterBuilderContext("FilterBuilderMatch");
  const group = useFilterGroupContext("FilterBuilderMatch");

  const Part = partElement(as, "select");
  return (
    <Part
      data-comp0="filter-builder-match"
      aria-label="Match"
      {...props}
      value={group.match}
      disabled={Boolean(disabled) || builder.disabled}
      onChange={(event: ChangeEvent<HTMLSelectElement>) => {
        onChange?.(event);
        if (event.defaultPrevented) return;
        const match = event.currentTarget.value === "any" ? "any" : "all";
        builder.update(group.id, (item) => (isFilterGroup(item) ? { ...item, match } : item));
      }}
    >
      {children ?? (
        <>
          <option value="all">All</option>
          <option value="any">Any</option>
        </>
      )}
    </Part>
  );
}

function useConditionUpdate(partName: string) {
  const builder = useFilterBuilderContext(partName);
  const { condition, field } = useFilterConditionContext(partName);
  return {
    builder,
    condition,
    field,
    change(update: (condition: FilterCondition) => FilterCondition) {
      builder.update(condition.id, (item) => (isFilterGroup(item) ? item : update(item)));
    },
  };
}

function options(choices: readonly { value: string; label: string }[], current: string) {
  const known = choices.some(({ value }) => value === current);
  return (
    <>
      {/* A saved filter can name something that no longer exists. Show it rather than another choice. */}
      {!known && <option value={current}>{current}</option>}
      {choices.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </>
  );
}

export type FilterBuilderFieldProps = Omit<
  ComponentProps<"select">,
  "children" | "value" | "defaultValue" | "multiple"
> &
  AsProp;

/** Chooses what the condition looks at. A new field starts its value over. */
export function FilterBuilderField({ as, disabled, onChange, ...props }: FilterBuilderFieldProps) {
  const { builder, condition, change } = useConditionUpdate("FilterBuilderField");

  const Part = partElement(as, "select");
  return (
    <Part
      data-comp0="filter-builder-field"
      aria-label="Field"
      {...props}
      value={condition.field}
      disabled={Boolean(disabled) || builder.disabled}
      onChange={(event: ChangeEvent<HTMLSelectElement>) => {
        onChange?.(event);
        const next = builder.fields.find(({ value }) => value === event.currentTarget.value);
        if (next && !event.defaultPrevented) change((current) => withField(current, next));
      }}
    >
      {options(builder.fields, condition.field)}
    </Part>
  );
}

export type FilterBuilderOperatorProps = Omit<
  ComponentProps<"select">,
  "children" | "value" | "defaultValue" | "multiple"
> &
  AsProp;

/** Chooses how to compare, from the operators of the condition's field. */
export function FilterBuilderOperator({
  as,
  disabled,
  onChange,
  ...props
}: FilterBuilderOperatorProps) {
  const { builder, condition, field, change } = useConditionUpdate("FilterBuilderOperator");

  const Part = partElement(as, "select");
  return (
    <Part
      data-comp0="filter-builder-operator"
      aria-label="Operator"
      {...props}
      value={condition.operator}
      disabled={Boolean(disabled) || builder.disabled}
      onChange={(event: ChangeEvent<HTMLSelectElement>) => {
        onChange?.(event);
        if (event.defaultPrevented) return;
        const operator = event.currentTarget.value;
        change((current) => withOperator(current, field, operator));
      }}
    >
      {options(field?.operators ?? [], condition.operator)}
    </Part>
  );
}

export type FilterValueState = {
  value: string;
  onChange: (value: string) => void;
  field: FilterField | undefined;
  operator: string;
  disabled: boolean;
};

export type FilterBuilderValueProps = Pick<SelectProps, "aria-label" | "className" | "id"> & {
  /** Renders your own control, such as a Combobox or a DatePicker. It needs a name of its own. */
  children?: ((state: FilterValueState) => ReactNode) | undefined;
};

/**
 * What the condition compares with: a select when the field has options, otherwise an input
 * of the field's type. It renders nothing for an operator that takes no value.
 */
export function FilterBuilderValue({
  children,
  "aria-label": ariaLabel = "Value",
  ...props
}: FilterBuilderValueProps) {
  const { builder, condition, field, change } = useConditionUpdate("FilterBuilderValue");
  const operator = field?.operators.find(({ value }) => value === condition.operator);
  if (operator?.takesValue === false) return null;

  const setValue = (value: string) => change((current) => ({ ...current, value }));
  if (children) {
    return children({
      value: condition.value,
      onChange: setValue,
      field,
      operator: condition.operator,
      disabled: builder.disabled,
    });
  }
  if (field?.options) {
    return (
      <select
        data-comp0="filter-builder-value"
        {...props}
        aria-label={ariaLabel}
        value={condition.value}
        disabled={builder.disabled}
        onChange={(event) => setValue(event.currentTarget.value)}
      >
        {options(field.options, condition.value)}
      </select>
    );
  }
  return (
    <input
      data-comp0="filter-builder-value"
      {...props}
      aria-label={ariaLabel}
      type={field?.type ?? "text"}
      value={condition.value}
      disabled={builder.disabled}
      onChange={(event) => setValue(event.currentTarget.value)}
    />
  );
}

export type FilterBuilderRemoveProps = Omit<ButtonProps, "command" | "commandfor" | "pending">;

/**
 * Removes the condition it is in, or the group when it is outside a condition. Focus moves to
 * the next condition's remove button, or to the add button once none is left.
 */
export function FilterBuilderRemove({ onClick, disabled, ...props }: FilterBuilderRemoveProps) {
  const builder = useFilterBuilderContext("FilterBuilderRemove");
  const group = useFilterGroupContext("FilterBuilderRemove");
  const condition = useOptionalConditionContext();
  const id = condition?.condition.id ?? group.id;
  return (
    <Button
      {...props}
      data-comp0="filter-builder-remove"
      disabled={Boolean(disabled) || builder.disabled}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) builder.remove(id);
      }}
    />
  );
}

export type FilterBuilderAddConditionProps = Omit<
  ButtonProps,
  "command" | "commandfor" | "pending"
>;

/** Adds a condition to the group and moves focus to its field. */
export function FilterBuilderAddCondition({
  onClick,
  disabled,
  ...props
}: FilterBuilderAddConditionProps) {
  const builder = useFilterBuilderContext("FilterBuilderAddCondition");
  const group = useFilterGroupContext("FilterBuilderAddCondition");
  return (
    <Button
      {...props}
      data-comp0="filter-builder-add-condition"
      disabled={Boolean(disabled) || builder.disabled}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) builder.add(group.id, "condition");
      }}
    />
  );
}

export type FilterBuilderAddGroupProps = Omit<ButtonProps, "command" | "commandfor" | "pending">;

/** Adds a nested group with one condition and moves focus to that condition's field. */
export function FilterBuilderAddGroup({ onClick, disabled, ...props }: FilterBuilderAddGroupProps) {
  const builder = useFilterBuilderContext("FilterBuilderAddGroup");
  const group = useFilterGroupContext("FilterBuilderAddGroup");
  return (
    <Button
      {...props}
      data-comp0="filter-builder-add-group"
      disabled={Boolean(disabled) || builder.disabled}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) builder.add(group.id, "group");
      }}
    />
  );
}
