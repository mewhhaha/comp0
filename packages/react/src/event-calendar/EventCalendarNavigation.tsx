import { type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { Button, type ButtonProps } from "../button/Button.js";
import { dateFormat } from "../internal/date-format.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { dayMinutes, visibleDates } from "./event-calendar-model.js";
import { formatMinutes, useEventCalendarContext } from "./event-calendar-shared.js";

export type EventCalendarHeaderProps = Omit<ComponentProps<"div">, "children" | "id"> &
  AsProp & {
    /** Custom content; it receives the localized name of the period. */
    children?: ((label: string) => ReactNode) | undefined;
  };

/** The day, week, or month on show. It names the grid and announces itself when it changes. */
export function EventCalendarHeader({ as, children, ...props }: EventCalendarHeaderProps) {
  const { view, date, weekStart, locale, headerId } =
    useEventCalendarContext("EventCalendarHeader");
  let label = formatMinutes(locale, dayMinutes(date), { dateStyle: "full" });
  if (view === "month") {
    label = formatMinutes(locale, dayMinutes(date), { month: "long", year: "numeric" });
  }
  if (view === "week") {
    const week = visibleDates(view, date, weekStart);
    const noon = (day: string) => new Date(dayMinutes(day) * 60_000);
    const options = { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" } as const;
    label = dateFormat(locale, options).formatRange(noon(week[0]!.date), noon(week.at(-1)!.date));
  }

  const Part = partElement(as, "div");
  return (
    <Part data-comp0="event-calendar-header" {...props} id={headerId} aria-live="polite">
      {children ? children(label) : label}
    </Part>
  );
}

export type EventCalendarPreviousProps = Omit<ButtonProps, "command" | "commandfor" | "pending">;

/** Shows the day, week, or month before. The default `aria-label` is "Previous" and the view. */
export function EventCalendarPrevious({ onClick, ...props }: EventCalendarPreviousProps) {
  const { view, page } = useEventCalendarContext("EventCalendarPrevious");
  return (
    <Button
      data-comp0="event-calendar-previous"
      aria-label={`Previous ${view}`}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) page(-1);
      }}
    >
      {props.children ?? "‹"}
    </Button>
  );
}

export type EventCalendarNextProps = Omit<ButtonProps, "command" | "commandfor" | "pending">;

/** Shows the day, week, or month after. The default `aria-label` is "Next" and the view. */
export function EventCalendarNext({ onClick, ...props }: EventCalendarNextProps) {
  const { view, page } = useEventCalendarContext("EventCalendarNext");
  return (
    <Button
      data-comp0="event-calendar-next"
      aria-label={`Next ${view}`}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) page(1);
      }}
    >
      {props.children ?? "›"}
    </Button>
  );
}

export type EventCalendarTodayProps = Omit<ButtonProps, "command" | "commandfor" | "pending">;

/** Shows the period that holds today. */
export function EventCalendarToday({ onClick, ...props }: EventCalendarTodayProps) {
  const { today, setDate } = useEventCalendarContext("EventCalendarToday");
  return (
    <Button
      data-comp0="event-calendar-today"
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setDate(today);
      }}
    >
      {props.children ?? "Today"}
    </Button>
  );
}

export type EventCalendarWeekdaysProps = ComponentProps<"div"> & AsProp;

/**
 * The weekday names above the month view, one span each. It renders only there, and is hidden
 * from screen readers because every day already says its weekday.
 */
export function EventCalendarWeekdays({ as, ...props }: EventCalendarWeekdaysProps) {
  const { view, date, weekStart, locale } = useEventCalendarContext("EventCalendarWeekdays");
  if (view !== "month") return null;

  const Part = partElement(as, "div");
  return (
    <Part data-comp0="event-calendar-weekdays" {...props} aria-hidden="true">
      {visibleDates("week", date, weekStart).map((day) => (
        <span key={day.date}>
          {formatMinutes(locale, dayMinutes(day.date), { weekday: "short" })}
        </span>
      ))}
    </Part>
  );
}

export type EventCalendarHoursProps = ComponentProps<"div"> & AsProp;

/**
 * The hours beside the time axis, one span each, with its place from 0 to 1 in
 * `--comp0-event-calendar-hour`. It renders only in the day and week views, and is hidden
 * from screen readers because every event already says its time.
 */
export function EventCalendarHours({ as, ...props }: EventCalendarHoursProps) {
  const { view, layout, locale } = useEventCalendarContext("EventCalendarHours");
  if (view === "month") return null;
  const { start, end } = layout.hours;

  const Part = partElement(as, "div");
  return (
    <Part data-comp0="event-calendar-hours" {...props} aria-hidden="true">
      {Array.from({ length: end - start }, (_, index) => (
        <span
          key={index}
          style={{ "--comp0-event-calendar-hour": index / (end - start) } as CSSProperties}
        >
          {formatMinutes(locale, (start + index) * 60, { hour: "numeric" })}
        </span>
      ))}
    </Part>
  );
}
