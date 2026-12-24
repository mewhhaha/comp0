import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useControllableState } from "@comp0/core";
import { resolveWeekStart } from "../calendar/calendar-shared.js";
import { todayISODate } from "../internal/date.js";
import { useWarnOnce } from "../internal/dev.js";
import { type RootProps, rootElement } from "../internal/polymorphic.js";
import { useValueStore } from "../internal/value-store.js";
import { writingDirection } from "../internal/writing-direction.js";
import {
  changeSpan,
  dayMinutes,
  isResizable,
  keyChange,
  layoutEvents,
  minutesToDate,
  pageDate,
  spanToEvent,
  type CalendarEvent,
  type EventCalendarView,
  type EventChange,
  type EventSegment,
  type EventSpan,
} from "./event-calendar-model.js";
import { createElementMap, EventCalendarContext, spanLabel } from "./event-calendar-shared.js";
import { useEventDrag } from "./use-event-drag.js";

const noEvents: readonly never[] = [];

/** Where the arrow keys go from an event: through the day, or to the nearest one in another. */
function arrowTarget(
  key: string,
  segment: EventSegment,
  primaries: EventSegment[],
  forward: 1 | -1,
) {
  const index = primaries.findIndex(({ event }) => event.value === segment.event.value);
  if (key === "ArrowDown") return primaries[index + 1];
  if (key === "ArrowUp") return primaries[index - 1];
  if (key === "Home") return primaries[0];
  if (key === "End") return primaries.at(-1);
  if (key !== "ArrowLeft" && key !== "ArrowRight") return undefined;

  const step = key === "ArrowRight" ? forward : -forward;
  let next = primaries[index + step];
  while (next && next.date === segment.date) next = primaries[primaries.indexOf(next) + step];
  if (!next) return undefined;
  const timeOfDay = ({ span, date }: EventSegment) => span.start - dayMinutes(date);
  const wanted = timeOfDay(segment);
  const distance = (other: EventSegment) => Math.abs(timeOfDay(other) - wanted);
  const day = primaries.filter(({ date }) => date === next.date);
  return day.reduce((best, other) => (distance(other) < distance(best) ? other : best));
}

export type EventCalendarProps<T extends CalendarEvent = CalendarEvent> = RootProps<{
  children?: ReactNode | undefined;
  /** The events, in any order. Your own fields on them are kept. */
  value?: readonly T[] | undefined;
  defaultValue?: readonly T[] | undefined;
  /** Receives every event after one of them moved or changed length. */
  onChange?: ((value: readonly T[]) => void) | undefined;
  /** Receives just the event that moved or changed length, for saving it. */
  onEventChange?: ((event: T) => void) | undefined;
  /** Defaults to `week`. */
  view?: EventCalendarView | undefined;
  /** A day in the period on show, as `YYYY-MM-DD`. */
  date?: string | undefined;
  /** Defaults to today. */
  defaultDate?: string | undefined;
  onDateChange?: ((date: string) => void) | undefined;
  /** The first hour on the time axis, from 0. The axis grows to fit events outside it. */
  startHour?: number | undefined;
  /** The hour the time axis ends at, up to 24. */
  endHour?: number | undefined;
  /** How many minutes one step of a move or resize takes. Defaults to 15. */
  step?: number | undefined;
  /** BCP 47 tag for names, times, and the first day of the week. Defaults to the browser's. */
  locale?: string | undefined;
  /** Shows the events without letting people move or resize them. */
  readOnly?: boolean | undefined;
}>;

/**
 * Events on days, weeks, or months, which people move and resize by dragging or with
 * Alt and the arrow keys. All of the events are one tab stop. Times are local wall time.
 */
export function EventCalendar<T extends CalendarEvent = CalendarEvent>({
  as,
  children,
  value,
  defaultValue = noEvents,
  onChange,
  onEventChange,
  view = "week",
  date: dateProp,
  defaultDate,
  onDateChange,
  startHour = 0,
  endHour = 24,
  step: stepProp = 15,
  locale,
  readOnly = false,
  ...props
}: EventCalendarProps<T>) {
  const warn = useWarnOnce();
  const headerId = useId();
  const today = todayISODate();
  const [events, setEvents] = useControllableState<readonly T[]>({ value, defaultValue, onChange });
  const [date, setDate] = useControllableState({
    value: dateProp,
    defaultValue: defaultDate ?? today,
    onChange: onDateChange,
  });
  const active = useValueStore("");
  const [announcement, setAnnouncement] = useState<{ id: number; text: string } | null>(null);
  const [days] = useState(createElementMap);
  const [axes] = useState(createElementMap);
  const [buttons] = useState(createElementMap);
  const focused = useRef("");

  const step = Number.isFinite(stepProp) && stepProp >= 1 ? Math.round(stepProp) : 15;
  const weekStart = resolveWeekStart(locale);
  const hours = {
    start: Math.min(Math.max(Math.floor(startHour), 0), 23),
    end: Math.min(Math.max(Math.ceil(endHour), Math.floor(startHour) + 1, 1), 24),
  };
  const options = { view, date, weekStart, hours };
  const settled = layoutEvents(warn, events, options);

  const change = (segment: EventSegment, span: EventSpan) => {
    const { value: changedValue } = segment.event;
    const event = events.find((candidate) => candidate.value === changedValue);
    if (!event) return;
    const next = spanToEvent(event, span);
    setEvents(events.map((candidate) => (candidate === event ? next : candidate)));
    onEventChange?.(next);
    const text = `${event.title}, ${spanLabel(locale, span, true)}`;
    setAnnouncement((last) => ({ id: (last?.id ?? 0) + 1, text }));
    const start = minutesToDate(span.start);
    // Follow an event that the keyboard moved off the page.
    if (!settled.dates.some((day) => day.date === start)) setDate(start);
  };
  const { draft, startDrag } = useEventDrag({
    days,
    axes,
    hours: settled.hours,
    step,
    onDrop: change,
  });

  let layout = settled;
  if (draft) {
    const preview = events.map((event) =>
      event.value === draft.value ? spanToEvent(event, draft.span) : event,
    );
    layout = layoutEvents(warn, preview, { ...options, fixedHours: draft.hours });
  }

  // Moving an event to another day renders it inside that day, which replaces the button.
  useLayoutEffect(() => {
    if (focused.current === "") return;
    const button = buttons.get(focused.current);
    const { activeElement, body } = button?.ownerDocument ?? document;
    if (activeElement !== null && activeElement !== body) return;
    (button ?? buttons.get(settled.order[0] ?? ""))?.focus();
  });

  const context = {
    view,
    date,
    today,
    weekStart,
    locale,
    headerId,
    layout,
    readOnly,
    dragging: draft?.value ?? "",
    announcement,
    active,
    setDate,
    page: (amount: number) => setDate(pageDate(view, date, amount)),
    registerDay: days.register,
    registerAxis: axes.register,
    registerEvent: buttons.register,
    clickEvent: (key: string) => buttons.get(key)?.click(),
    onEventFocus(key: string) {
      focused.current = key;
      active.set(key);
    },
    onEventBlur(element: HTMLElement, next: EventTarget | null) {
      if (next) {
        focused.current = "";
        return;
      }
      // An element that left the page also blurs, and then its replacement takes focus back.
      queueMicrotask(() => {
        const { activeElement } = element.ownerDocument;
        if (element.isConnected && activeElement !== element) focused.current = "";
      });
    },
    onEventKeyDown(event: KeyboardEvent<HTMLElement>, segment: EventSegment) {
      if (event.ctrlKey || event.metaKey) return;
      const forward = writingDirection(event.currentTarget) === "rtl" ? -1 : 1;
      if (event.altKey && event.key.startsWith("Arrow")) {
        // Alt+ArrowLeft would leave the page in some browsers, also when nothing moves.
        event.preventDefault();
        if (readOnly || segment.event.readOnly) return;
        const resize = event.shiftKey;
        if (resize && !isResizable(segment)) return;
        const minutes = keyChange(event.key, { resize, forward, step, view }, segment);
        const span = changeSpan(segment.span, resize ? "end" : "move", minutes, step);
        if (span.start !== segment.span.start || span.end !== segment.span.end) {
          change(segment, span);
        }
        return;
      }
      if (event.altKey || event.shiftKey) return;
      const primaries = [...layout.segments.values()].flat().filter(({ primary }) => primary);
      const target = arrowTarget(event.key, segment, primaries, forward);
      if (event.key.startsWith("Arrow") || target) event.preventDefault();
      if (target) buttons.get(target.event.value)?.focus();
    },
    startDrag(event: Parameters<typeof startDrag>[0], segment: EventSegment, edge: EventChange) {
      if (!readOnly && !segment.event.readOnly) startDrag(event, segment, edge);
    },
  };

  const Root = rootElement(as);
  return (
    <EventCalendarContext value={context}>
      <Root data-comp0="event-calendar" {...props} data-view={view}>
        {children}
      </Root>
    </EventCalendarContext>
  );
}
