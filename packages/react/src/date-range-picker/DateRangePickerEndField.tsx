import { useEffect, useRef } from "react";
import { useComposedRefs } from "@comp0/core";
import { useFieldContext } from "../field/field-shared.js";
import { FieldProvider } from "../field/FieldProvider.js";
import { DateField, type DateFieldProps } from "../date-field/DateField.js";
import { useDateRangePickerContext } from "./date-range-shared.js";

export type DateRangePickerEndFieldProps = DateFieldProps;

/** The end date input. Its default aria-label is the English "End date"; pass your own translation. */
export function DateRangePickerEndField({ disabled, ref, ...props }: DateRangePickerEndFieldProps) {
  const picker = useDateRangePickerContext("DateRangePickerEndField");
  // DateRangePicker provides a field context together with its own, which the required read above guarantees.
  const field = useFieldContext()!;
  let ariaLabel = props["aria-label"];
  if (ariaLabel === undefined && props["aria-labelledby"] === undefined) ariaLabel = "End date";

  const inputRef = useRef<HTMLInputElement>(null);
  const composedRef = useComposedRefs(ref, inputRef);
  // Reported as a custom error rather than a raised `min`, which would also move the step base
  // of a consumer-supplied `min` and `step`.
  const { orderInvalid } = picker;
  useEffect(() => {
    inputRef.current?.setCustomValidity(
      orderInvalid ? "The end date must not be before the start date." : "",
    );
  }, [orderInvalid]);

  return (
    <FieldProvider
      value={{
        ...field,
        controlId: picker.endFieldId,
        value: picker.value[1],
        setValue: picker.setEnd,
      }}
    >
      <DateField
        {...props}
        disabled={Boolean(disabled || picker.disabled)}
        form={picker.form ?? props.form}
        ref={composedRef}
        aria-invalid={picker.orderInvalid || props["aria-invalid"]}
        aria-label={ariaLabel}
      />
    </FieldProvider>
  );
}
