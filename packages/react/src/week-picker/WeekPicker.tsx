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

export type WeekPickerProps = RootProps<PeriodOptions>;

/** Selects a week as YYYY-Www. */
export function WeekPicker(props: WeekPickerProps) {
  return <PeriodRoot {...props} unit="week" />;
}

export type WeekPickerTriggerProps = PeriodTriggerProps;

export function WeekPickerTrigger(props: WeekPickerTriggerProps) {
  return <PeriodTrigger {...props} />;
}

export type WeekPickerPopoverProps = PeriodPopoverProps;

export function WeekPickerPopover(props: WeekPickerPopoverProps) {
  return <PeriodPopover {...props} />;
}

export type WeekPickerPreviousProps = Omit<PeriodStepProps, "direction">;

export function WeekPickerPrevious(props: WeekPickerPreviousProps) {
  return <PeriodStep {...props} direction="previous" />;
}

export type WeekPickerHeaderProps = PeriodHeaderProps;

export function WeekPickerHeader(props: WeekPickerHeaderProps) {
  return <PeriodHeader {...props} />;
}

export type WeekPickerNextProps = Omit<PeriodStepProps, "direction">;

export function WeekPickerNext(props: WeekPickerNextProps) {
  return <PeriodStep {...props} direction="next" />;
}

export type WeekPickerGridProps = PeriodGridProps;

export function WeekPickerGrid(props: WeekPickerGridProps) {
  return <PeriodGrid {...props} />;
}
