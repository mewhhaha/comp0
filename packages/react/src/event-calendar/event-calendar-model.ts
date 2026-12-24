import { addDays, addMonths, isValidISODate, monthMatrix, parseISODate } from "../internal/date.js";
import type { Warn } from "../internal/dev.js";

export type EventCalendarView = "day" | "week" | "month";

/**
 * An event in local wall time, with no time zone: convert to the reader's zone before you
 * pass it in. `YYYY-MM-DD` dates make an all-day event that includes its last day, and
 * `YYYY-MM-DDTHH:mm` times make a timed one that stops at its end.
 */
export type CalendarEvent = {
  /** Identifies the event. */
  value: string;
  title: string;
  start: string;
  end: string;
  /** Keeps this event where it is. */
  readOnly?: boolean | undefined;
};

/** One day the calendar shows. */
export type EventCalendarDate = {
  date: string;
  /** In the month view, a day that belongs to the month before or after. */
  outsideMonth: boolean;
};

/** An event's time in whole minutes since 1970, with an exclusive end. */
export type EventSpan = { start: number; end: number; allDay: boolean };

/** The part of an event that shows on one day. */
export type EventSegment = {
  event: CalendarEvent;
  span: EventSpan;
  date: string;
  /** Whether it sits on the time axis rather than in a stack. */
  timed: boolean;
  /** Where it starts and ends on the time axis, from 0 to 1. */
  top: number;
  bottom: number;
  /** Its column among overlapping timed events, or its row in a stack. */
  lane: number;
  lanes: number;
  continuesBefore: boolean;
  continuesAfter: boolean;
  /** The first segment in view. It is the real button; the others repeat it for the eye. */
  primary: boolean;
};

export type HourRange = { start: number; end: number };

export const minutesPerDay = 1440;
const daysPerWeek = 7;
const TIME_PATTERN = /^(\d{4}-\d{2}-\d{2})T([01]\d|2[0-3]):([0-5]\d)(?::\d{2}(?:\.\d+)?)?$/;

export function dayMinutes(date: string) {
  const parsed = parseISODate(date);
  // Parsed dates sit at noon.
  return parsed ? Math.floor(parsed.getTime() / 60_000 / minutesPerDay) * minutesPerDay : NaN;
}

function toISO(minutes: number) {
  return new Date(minutes * 60_000).toISOString().slice(0, 16);
}

export function minutesToDate(minutes: number) {
  return toISO(minutes).slice(0, 10);
}

function timeMinutes(value: string) {
  const match = TIME_PATTERN.exec(value);
  if (!match) return NaN;
  return dayMinutes(match[1]!) + Number(match[2]) * 60 + Number(match[3]);
}

/** Reads an event's time, or returns null when it is malformed or ends before it starts. */
export function eventSpan(event: Pick<CalendarEvent, "start" | "end">): EventSpan | null {
  const allDay = isValidISODate(event.start) && isValidISODate(event.end);
  const start = allDay ? dayMinutes(event.start) : timeMinutes(event.start);
  const end = allDay ? dayMinutes(event.end) + minutesPerDay : timeMinutes(event.end);
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return null;
  return { start, end, allDay };
}

/** Writes a span back in the format the event uses. */
export function spanToEvent<T extends CalendarEvent>(event: T, span: EventSpan): T {
  if (span.allDay) {
    const last = minutesToDate(span.end - minutesPerDay);
    return { ...event, start: minutesToDate(span.start), end: last };
  }
  return { ...event, start: toISO(span.start), end: toISO(span.end) };
}

/** Whether an event is shown in a stack rather than on the time axis. */
export function isLong(span: EventSpan) {
  return span.allDay || span.end - span.start >= minutesPerDay;
}

/** The first day of the week that holds `date`. */
function weekStartOf(date: string, weekStart: number) {
  const weekday = parseISODate(date)?.getUTCDay() ?? 0;
  return addDays(date, -((weekday - (weekStart % daysPerWeek) + daysPerWeek) % daysPerWeek));
}

export function visibleDates(
  view: EventCalendarView,
  date: string,
  weekStart: number,
): EventCalendarDate[] {
  if (view === "day") return [{ date, outsideMonth: false }];
  if (view === "week") {
    const first = weekStartOf(date, weekStart);
    return Array.from({ length: daysPerWeek }, (_, index) => ({
      date: addDays(first, index),
      outsideMonth: false,
    }));
  }
  const weeks = monthMatrix(date.slice(0, 7), weekStart);
  return weeks.flat().map(({ iso, outsideMonth }) => ({ date: iso, outsideMonth }));
}

/** The date one page before or after. */
export function pageDate(view: EventCalendarView, date: string, amount: number) {
  if (view === "month") return addMonths(date, amount);
  return addDays(date, amount * (view === "week" ? daysPerWeek : 1));
}

/** Numbers items so that none overlaps another with the same number. Items come sorted by start. */
function assignLanes(items: readonly { start: number; end: number }[]) {
  const ends: number[] = [];
  return items.map(({ start, end }) => {
    let lane = ends.findIndex((busyUntil) => busyUntil <= start);
    if (lane === -1) lane = ends.length;
    ends[lane] = end;
    return lane;
  });
}

const earlierThenLonger = (a: EventSegment, b: EventSegment) =>
  a.span.start - b.span.start || b.span.end - a.span.end;

/** Places timed events that overlap side by side. Each run of overlaps shares its columns. */
function layoutTimed(segments: EventSegment[], day: number) {
  segments.sort(earlierThenLonger);
  // Compare what shows on this day, and give an event with no length a moment of its own.
  const shown = segments.map(({ span }) => {
    const start = Math.max(span.start, day);
    return { start, end: Math.max(Math.min(span.end, day + minutesPerDay), start + 1) };
  });
  let first = 0;
  let runEnd = -Infinity;
  const finish = (next: number) => {
    const run = assignLanes(shown.slice(first, next));
    const lanes = Math.max(...run) + 1;
    run.forEach((lane, index) => Object.assign(segments[first + index]!, { lane, lanes }));
    first = next;
  };
  shown.forEach(({ start, end }, index) => {
    if (index > first && start >= runEnd) finish(index);
    runEnd = Math.max(runEnd, end);
  });
  if (segments.length > first) finish(segments.length);
}

/** Gives each event in a week one row, so an event that spans days lines up across them. */
function layoutStack(segments: EventSegment[]) {
  const byEvent = new Map<string, EventSegment[]>();
  for (const segment of segments) {
    const same = byEvent.get(segment.event.value);
    if (same) same.push(segment);
    else byEvent.set(segment.event.value, [segment]);
  }
  const rows = [...byEvent.values()].sort(([a], [b]) => {
    if (isLong(a!.span) !== isLong(b!.span)) return isLong(a!.span) ? -1 : 1;
    return earlierThenLonger(a!, b!);
  });
  const occupied: Set<string>[] = [];
  for (const row of rows) {
    let lane = occupied.findIndex((dates) => row.every(({ date }) => !dates.has(date)));
    if (lane === -1) lane = occupied.push(new Set()) - 1;
    for (const segment of row) {
      occupied[lane]!.add(segment.date);
      segment.lane = lane;
    }
  }
  for (const segment of segments) segment.lanes = occupied.length;
  segments.sort((a, b) => a.lane - b.lane);
}

export type EventLayout = {
  dates: EventCalendarDate[];
  /** The hours the time axis covers. It grows past the requested ones to fit every event. */
  hours: HourRange;
  segments: Map<string, EventSegment[]>;
  /** The events in view, in the order the arrow keys visit them. */
  order: string[];
};

type LayoutOptions = {
  view: EventCalendarView;
  date: string;
  weekStart: number;
  hours: HourRange;
  /** Keeps the axis still while an event is dragged. */
  fixedHours?: HourRange | undefined;
};

export function layoutEvents(
  warn: Warn,
  events: readonly CalendarEvent[],
  { view, date, weekStart, hours: requested, fixedHours }: LayoutOptions,
): EventLayout {
  const dates = visibleDates(view, date, weekStart);
  const segments = new Map(dates.map((day): [string, EventSegment[]] => [day.date, []]));
  const starts = new Map(dates.map((day) => [day.date, dayMinutes(day.date)]));
  const seen = new Set<string>();
  const hours = { ...requested };

  for (const event of events) {
    const span = eventSpan(event);
    if (!span) {
      warn(
        `EventCalendar:time:${event.value}:${event.start}:${event.end}`,
        `EventCalendar ignored event "${event.value}". Its start and end must both be YYYY-MM-DD dates or YYYY-MM-DDTHH:mm times, in order.`,
      );
      continue;
    }
    if (seen.has(event.value)) {
      warn(
        `EventCalendar:duplicate:${event.value}`,
        `EventCalendar ignored a second event with the value "${event.value}". Values must be unique.`,
      );
      continue;
    }
    seen.add(event.value);
    let primary = true;
    for (const { date: day } of dates) {
      const dayStart = starts.get(day)!;
      const dayEnd = dayStart + minutesPerDay;
      const instant = span.start === span.end && span.start >= dayStart && span.start < dayEnd;
      if (!instant && (span.start >= dayEnd || span.end <= dayStart)) continue;
      const timed = view !== "month" && !isLong(span);
      const top = Math.max(span.start - dayStart, 0);
      const bottom = Math.min(span.end - dayStart, minutesPerDay);
      if (timed) {
        hours.start = Math.min(hours.start, Math.floor(top / 60));
        hours.end = Math.max(hours.end, Math.ceil(bottom / 60));
      }
      segments.get(day)!.push({
        event,
        span,
        date: day,
        timed,
        top,
        bottom,
        lane: 0,
        lanes: 1,
        continuesBefore: span.start < dayStart,
        continuesAfter: span.end > dayEnd,
        primary,
      });
      primary = false;
    }
  }

  const shown = fixedHours ?? hours;
  const length = (shown.end - shown.start) * 60;
  const fraction = (minutes: number) =>
    Math.min(Math.max((minutes - shown.start * 60) / length, 0), 1);
  for (let week = 0; week < dates.length; week += daysPerWeek) {
    const days = dates.slice(week, week + daysPerWeek);
    layoutStack(days.flatMap((day) => segments.get(day.date)!.filter(({ timed }) => !timed)));
  }
  const order: string[] = [];
  for (const { date: day } of dates) {
    const all = segments.get(day)!;
    const stacked = all.filter(({ timed }) => !timed).sort((a, b) => a.lane - b.lane);
    const timed = all.filter((segment) => segment.timed);
    layoutTimed(timed, starts.get(day)!);
    for (const segment of timed) {
      segment.top = fraction(segment.top);
      segment.bottom = fraction(segment.bottom);
    }
    segments.set(day, [...stacked, ...timed]);
    for (const { primary, event } of segments.get(day)!) if (primary) order.push(event.value);
  }
  return { dates, hours: shown, segments, order };
}

/** Which part of an event a drag or a key press changes. */
export type EventChange = "move" | "start" | "end";

/** Applies a change to an event's time. It keeps at least one step, or one day, of length. */
export function changeSpan(
  span: EventSpan,
  change: EventChange,
  minutes: number,
  step: number,
): EventSpan {
  const shortest = isLong(span) ? minutesPerDay : step;
  if (change === "move") {
    return { ...span, start: span.start + minutes, end: span.end + minutes };
  }
  if (change === "start") {
    return { ...span, start: Math.min(span.start + minutes, span.end - shortest) };
  }
  return { ...span, end: Math.max(span.end + minutes, span.start + shortest) };
}

/** Keeps a timed event that fits in one day inside the hours on show while it is dragged. */
export function clampToHours(
  minutes: number,
  span: EventSpan,
  change: EventChange,
  hours: HourRange,
) {
  const day = Math.floor(span.start / minutesPerDay) * minutesPerDay;
  const from = day + hours.start * 60;
  const to = day + hours.end * 60;
  if (span.end > to || span.start < from) return minutes;
  const least = change === "end" ? -Infinity : from - span.start;
  const most = change === "start" ? Infinity : to - span.end;
  return Math.min(Math.max(minutes, least), most);
}

/** Whether an event's edges can move where it is shown: by minutes on the axis, else by days. */
export function isResizable({ timed, span }: EventSegment) {
  return timed || isLong(span);
}

/** How an arrow key changes an event: by days and weeks in a stack, by minutes on the axis. */
export function keyChange(
  key: string,
  {
    resize,
    forward,
    step,
    view,
  }: {
    resize: boolean;
    /** 1 when ArrowRight goes to the next day, -1 in right-to-left text. */
    forward: 1 | -1;
    step: number;
    view: EventCalendarView;
  },
  segment: EventSegment,
): number {
  const across = key === "ArrowRight" ? forward : -forward;
  const down = key === "ArrowDown" ? 1 : -1;
  const horizontal = key === "ArrowRight" || key === "ArrowLeft";
  if (horizontal) return resize && segment.timed ? 0 : across * minutesPerDay;
  if (segment.timed) return down * step;
  return view === "month" ? down * minutesPerDay * daysPerWeek : 0;
}
