import { type RootProps } from "../internal/polymorphic.js";
import {
  PeriodRoot,
  PeriodTrigger,
  PeriodPopover,
  PeriodStep,
  PeriodHeader,
  PeriodGrid,
  type PeriodOptions,
  type PeriodTriggerProps,
  type PeriodPopoverProps,
  type PeriodStepProps,
  type PeriodHeaderProps,
  type PeriodGridProps,
} from "../internal/period-picker.js";

export type YearPickerProps = RootProps<PeriodOptions>;

/** Selects a year as YYYY. */
export function YearPicker(props: YearPickerProps) {
  return <PeriodRoot {...props} unit="year" />;
}

export type YearPickerTriggerProps = PeriodTriggerProps;

export function YearPickerTrigger(props: YearPickerTriggerProps) {
  return <PeriodTrigger {...props} />;
}

export type YearPickerPopoverProps = PeriodPopoverProps;

export function YearPickerPopover(props: YearPickerPopoverProps) {
  return <PeriodPopover {...props} />;
}

export type YearPickerPreviousProps = Omit<PeriodStepProps, "direction">;

export function YearPickerPrevious(props: YearPickerPreviousProps) {
  return <PeriodStep {...props} direction="previous" />;
}

export type YearPickerHeaderProps = PeriodHeaderProps;

export function YearPickerHeader(props: YearPickerHeaderProps) {
  return <PeriodHeader {...props} />;
}

export type YearPickerNextProps = Omit<PeriodStepProps, "direction">;

export function YearPickerNext(props: YearPickerNextProps) {
  return <PeriodStep {...props} direction="next" />;
}

export type YearPickerGridProps = PeriodGridProps;

export function YearPickerGrid(props: YearPickerGridProps) {
  return <PeriodGrid {...props} />;
}
