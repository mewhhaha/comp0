import type { KeyboardEvent, PointerEvent } from "react";
import { createRequiredContext } from "../internal/context.js";
import { dateFormat } from "../internal/date-format.js";
import type { ValueStore } from "../internal/value-store.js";
import {
  isLong,
  minutesPerDay,
  type EventCalendarDate,
  type EventCalendarView,
  type EventChange,
  type EventLayout,
  type EventSegment,
  type EventSpan,
} from "./event-calendar-model.js";

export type ElementMap = ReturnType<typeof createElementMap>;

/** Rendered elements by date or event. A stale cleanup never removes a replacement. */
export function createElementMap() {
  const elements = new Map<string, HTMLElement>();
  return {
    get: (key: string) => elements.get(key),
    entries: () => elements.entries(),
    register(key: string, element: HTMLElement) {
      elements.set(key, element);
      return () => {
        if (elements.get(key) === element) elements.delete(key);
      };
    },
  };
}

type EventCalendarContextValue = {
  view: EventCalendarView;
  date: string;
  today: string;
  weekStart: number;
  locale: string | undefined;
  headerId: string;
  layout: EventLayout;
  readOnly: boolean;
  /** The event being dragged, or "". */
  dragging: string;
  announcement: { id: number; text: string } | null;
  /** The event the arrow keys last reached; the first one in view stands in for it. */
  active: ValueStore<string>;
  setDate: (date: string) => void;
  page: (amount: number) => void;
  registerDay: (date: string, element: HTMLElement) => () => void;
  registerAxis: (date: string, element: HTMLElement) => () => void;
  registerEvent: (value: string, element: HTMLElement) => () => void;
  /** Activates an event's button from its copy on another day. */
  clickEvent: (value: string) => void;
  onEventFocus: (value: string) => void;
  onEventBlur: (element: HTMLElement, next: EventTarget | null) => void;
  onEventKeyDown: (event: KeyboardEvent<HTMLElement>, segment: EventSegment) => void;
  startDrag: (event: PointerEvent<HTMLElement>, segment: EventSegment, change: EventChange) => void;
};

export const [EventCalendarContext, useEventCalendarContext] =
  createRequiredContext<EventCalendarContextValue>("EventCalendar");

export const [EventCalendarDayContext, useEventCalendarDayContext] =
  createRequiredContext<EventCalendarDate>("EventCalendarDay");

export const [EventSegmentContext, useEventSegmentContext] =
  createRequiredContext<EventSegment>("EventCalendarEvents");

export function formatMinutes(
  locale: string | undefined,
  minutes: number,
  options: Intl.DateTimeFormatOptions,
) {
  return dateFormat(locale, { ...options, timeZone: "UTC" }).format(new Date(minutes * 60_000));
}

const fullDate = { weekday: "long", year: "numeric", month: "long", day: "numeric" } as const;
const time = { hour: "numeric", minute: "2-digit" } as const;

/** An event's days and hours in words. `dated: false` leaves out a day that is said elsewhere. */
export function spanLabel(locale: string | undefined, span: EventSpan, dated: boolean) {
  const day = (minutes: number) => Math.floor(minutes / minutesPerDay);
  // An all-day event ends at midnight, which belongs to the next day.
  const last = span.allDay ? span.end - minutesPerDay : span.end;
  const oneDay = !isLong(span) || (span.allDay && day(span.start) === day(last));
  if (oneDay && span.allDay) {
    return dated ? formatMinutes(locale, span.start, fullDate) : "";
  }
  let options: Intl.DateTimeFormatOptions = time;
  if (dated || !oneDay) options = span.allDay ? fullDate : { ...fullDate, ...time };
  const format = dateFormat(locale, { ...options, timeZone: "UTC" });
  return format.formatRange(new Date(span.start * 60_000), new Date(last * 60_000));
}
