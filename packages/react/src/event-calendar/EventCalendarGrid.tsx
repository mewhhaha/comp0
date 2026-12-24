import { Fragment, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { dataAttr, useComposedRefs } from "@comp0/core";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { visuallyHiddenStyle } from "../visually-hidden/visually-hidden-shared.js";
import {
  dayMinutes,
  type CalendarEvent,
  type EventCalendarDate,
  type EventSegment,
} from "./event-calendar-model.js";
import {
  EventCalendarDayContext,
  EventSegmentContext,
  formatMinutes,
  useEventCalendarContext,
  useEventCalendarDayContext,
} from "./event-calendar-shared.js";

/* oxlint-disable jsx-a11y/prefer-tag-over-role -- Output represents a calculation result; this is advisory status. */

export type EventCalendarGridProps = Omit<ComponentProps<"div">, "children"> &
  AsProp & {
    /** Renders one day, usually an EventCalendarDay. The month view has whole weeks of them. */
    children: (day: EventCalendarDate) => ReactNode;
  };

/**
 * The days on show, in order. Lay them out in seven columns, or one for the day view. The
 * header names it. It also announces where an event went after a move.
 */
export function EventCalendarGrid({ as, children, style, ...props }: EventCalendarGridProps) {
  const { layout, view, headerId, announcement } = useEventCalendarContext("EventCalendarGrid");
  const { start, end } = layout.hours;
  let labelledBy = props["aria-labelledby"];
  if (labelledBy === undefined && props["aria-label"] === undefined) labelledBy = headerId;

  const Part = partElement(as, "div");
  return (
    <Part
      data-comp0="event-calendar-grid"
      {...props}
      role={props.role ?? "group"}
      aria-labelledby={labelledBy}
      data-view={view}
      style={{ "--comp0-event-calendar-hours": end - start, ...style } as CSSProperties}
    >
      <>
        {layout.dates.map((day) => (
          <Fragment key={day.date}>{children(day)}</Fragment>
        ))}
        <span role="status" style={visuallyHiddenStyle}>
          {announcement && <span key={announcement.id}>{announcement.text}</span>}
        </span>
      </>
    </Part>
  );
}

export type EventCalendarDayProps = ComponentProps<"div"> &
  AsProp & {
    /** The day as `YYYY-MM-DD`, from EventCalendarGrid. */
    date: string;
  };

/** One day, named with its full date. Events are dropped on it. */
export function EventCalendarDay({ as, date, ref, ...props }: EventCalendarDayProps) {
  const { layout, today, locale, registerDay } = useEventCalendarContext("EventCalendarDay");
  const composedRef = useComposedRefs<HTMLDivElement>(ref, (element) => {
    if (element) return registerDay(date, element);
  });
  const day = layout.dates.find((candidate) => candidate.date === date);
  if (!day) return null;
  const isToday = date === today;
  let label = props["aria-label"];
  if (label === undefined && props["aria-labelledby"] === undefined) {
    label = formatMinutes(locale, dayMinutes(date), { dateStyle: "full" });
  }

  const Part = partElement(as, "div");
  return (
    <EventCalendarDayContext value={day}>
      <Part
        data-comp0="event-calendar-day"
        {...props}
        ref={composedRef}
        role={props.role ?? "group"}
        aria-label={label}
        aria-current={isToday ? "date" : undefined}
        data-current={dataAttr(isToday)}
        data-outside-month={dataAttr(day.outsideMonth)}
        data-value={date}
      />
    </EventCalendarDayContext>
  );
}

export type EventCalendarDayLabelProps = ComponentProps<"span"> & AsProp;

/**
 * The day's visible label: its number, with the weekday outside the month view. It is hidden
 * from screen readers, because the day's own name says the full date.
 */
export function EventCalendarDayLabel({ as, children, ...props }: EventCalendarDayLabelProps) {
  const { view, locale } = useEventCalendarContext("EventCalendarDayLabel");
  const { date } = useEventCalendarDayContext("EventCalendarDayLabel");
  let options: Intl.DateTimeFormatOptions = { day: "numeric" };
  if (view !== "month") options = { weekday: "short", day: "numeric" };

  const Part = partElement(as, "span");
  return (
    <Part data-comp0="event-calendar-day-label" {...props} aria-hidden="true">
      {children ?? formatMinutes(locale, dayMinutes(date), options)}
    </Part>
  );
}

export type EventCalendarEventsProps<T extends CalendarEvent = CalendarEvent> = Omit<
  ComponentProps<"div">,
  "children"
> &
  AsProp & {
    /**
     * Which of the day's events to show. `timed` ones sit on the time axis, and `all-day`
     * also holds events of 24 hours or more. Leave it out in the month view.
     */
    type?: "all-day" | "timed" | undefined;
    /** Renders one event, usually an EventCalendarEvent. */
    children: (event: T) => ReactNode;
  };

/** The day's events. With `type="timed"` its height is the time axis that events move along. */
export function EventCalendarEvents<T extends CalendarEvent = CalendarEvent>({
  as,
  type,
  children,
  ref,
  ...props
}: EventCalendarEventsProps<T>) {
  const { layout, registerAxis } = useEventCalendarContext("EventCalendarEvents");
  const { date } = useEventCalendarDayContext("EventCalendarEvents");
  const composedRef = useComposedRefs<HTMLDivElement>(ref, (element) => {
    if (element && type === "timed") return registerAxis(date, element);
  });
  let segments: readonly EventSegment[] = layout.segments.get(date) ?? [];
  if (type) segments = segments.filter(({ timed }) => timed === (type === "timed"));

  const Part = partElement(as, "div");
  return (
    <Part data-comp0="event-calendar-events" {...props} ref={composedRef} data-type={type}>
      {segments.map((segment) => (
        <EventSegmentContext key={segment.event.value} value={segment}>
          {children(segment.event as T)}
        </EventSegmentContext>
      ))}
    </Part>
  );
}
