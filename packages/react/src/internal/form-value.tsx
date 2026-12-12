import { type ComponentProps, type Ref } from "react";
import { visuallyHiddenInputStyle } from "./visually-hidden-input.js";

export type FormValueProps = {
  /** Attached to the first input, for controls that anchor form reset or validity on it. */
  ref?: Ref<HTMLInputElement> | undefined;
  name: string | undefined;
  value: string | readonly string[] | undefined;
  form?: string | undefined;
  disabled?: boolean | undefined;
  /** A scalar control can participate in native validation even without a submission name. */
  required?: boolean | undefined;
  onInvalid?: ComponentProps<"input">["onInvalid"];
};

/**
 * Submits a composite control's value with its form through hidden inputs:
 * one per value, so a multi-value control serializes like a native multiple
 * select. An invalid handler opts scalar controls into native validity and reset.
 */
export function FormValue({
  ref,
  name,
  value,
  form,
  disabled,
  required,
  onInvalid,
}: FormValueProps) {
  // Hidden inputs cannot be required. Keep validation on a non-tabbable text
  // input and let the composite forward invalid focus to its visible control.
  if (typeof value === "string" && onInvalid) {
    return (
      <input
        ref={ref}
        type={required ? "text" : "hidden"}
        name={name}
        form={form}
        value={value}
        disabled={disabled}
        required={required}
        onInvalid={onInvalid}
        onChange={() => undefined}
        aria-hidden="true"
        tabIndex={-1}
        autoComplete="off"
        style={visuallyHiddenInputStyle}
      />
    );
  }
  if (!name || value === undefined) return null;
  const values = typeof value === "string" ? [value] : value;
  return (
    <>
      {values.map((entry, index) => (
        <input
          key={index}
          ref={index === 0 ? ref : undefined}
          type="hidden"
          name={name}
          value={entry}
          form={form}
          disabled={disabled}
        />
      ))}
    </>
  );
}
