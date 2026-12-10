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

  // Reported as a custom error rather than a raised `min`, which would also move the step base
  // of a consumer-supplied `min` and `step`. A ref callback also covers a replaced input element.
  const message = picker.orderInvalid ? "The end date must not be before the start date." : "";
  const composedRef = useComposedRefs(ref, (input: HTMLInputElement | null) => {
    input?.setCustomValidity(message);
  });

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
