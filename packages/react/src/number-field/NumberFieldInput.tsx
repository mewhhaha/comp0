import { type KeyboardEvent } from "react";
import { composeRefs } from "@comp0/core";
import { Input, type InputProps } from "../text-field/Input.js";
import { useNumberFieldContext } from "./number-field-shared.js";
import { useFormReset } from "../internal/form-control-state.js";

export type NumberFieldInputProps = Omit<
  InputProps,
  | "type"
  | "value"
  | "defaultValue"
  | "id"
  | "name"
  | "min"
  | "max"
  | "step"
  | "disabled"
  | "required"
>;

export function NumberFieldInput({ onChange, onKeyDown, ref, ...props }: NumberFieldInputProps) {
  const numberField = useNumberFieldContext("NumberFieldInput");
  useFormReset({
    controlRef: numberField.inputRef,
    form: props.form,
    state: numberField.valueState,
    readValue: (element) => element.valueAsNumber,
  });

  // A spinbutton's Home and End keys. The browser's number input only moves the caret.
  const moveToBound = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.defaultPrevented || event.currentTarget.readOnly) return;
    if (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
    let bound: number | undefined;
    if (event.key === "Home") bound = numberField.min;
    if (event.key === "End") bound = numberField.max;
    if (bound === undefined) return;
    event.preventDefault();
    const input = event.currentTarget;
    input.valueAsNumber = bound;
    // The maximum can lie between two steps; go back to the last step before it.
    if (input.validity.stepMismatch) input.stepDown();
    input.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }));
  };

  return (
    <Input
      {...props}
      ref={composeRefs(ref, numberField.inputRef)}
      id={numberField.controlId}
      type="number"
      value={Number.isNaN(numberField.value) ? "" : numberField.value}
      name={numberField.name}
      min={numberField.min}
      max={numberField.max}
      step={numberField.step}
      disabled={numberField.disabled}
      required={numberField.required}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        moveToBound(event);
      }}
      onChange={(event) => {
        onChange?.(event);
        if (!event.defaultPrevented) numberField.setValue(event.currentTarget.valueAsNumber);
      }}
    />
  );
}
