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

export type MonthPickerProps = RootProps<PeriodOptions>;

/** Selects a month as YYYY-MM. */
export function MonthPicker(props: MonthPickerProps) {
  return <PeriodRoot {...props} unit="month" />;
}

export type MonthPickerTriggerProps = PeriodTriggerProps;

export function MonthPickerTrigger(props: MonthPickerTriggerProps) {
  return <PeriodTrigger {...props} />;
}

export type MonthPickerPopoverProps = PeriodPopoverProps;

export function MonthPickerPopover(props: MonthPickerPopoverProps) {
  return <PeriodPopover {...props} />;
}

export type MonthPickerPreviousProps = Omit<PeriodStepProps, "direction">;

export function MonthPickerPrevious(props: MonthPickerPreviousProps) {
  return <PeriodStep {...props} direction="previous" />;
}

export type MonthPickerHeaderProps = PeriodHeaderProps;

export function MonthPickerHeader(props: MonthPickerHeaderProps) {
  return <PeriodHeader {...props} />;
}

export type MonthPickerNextProps = Omit<PeriodStepProps, "direction">;

export function MonthPickerNext(props: MonthPickerNextProps) {
  return <PeriodStep {...props} direction="next" />;
}

export type MonthPickerGridProps = PeriodGridProps;

export function MonthPickerGrid(props: MonthPickerGridProps) {
  return <PeriodGrid {...props} />;
}
