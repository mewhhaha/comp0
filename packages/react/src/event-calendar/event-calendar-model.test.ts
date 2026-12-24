import { describe, expect, it, vi } from "vitest";
import {
  changeSpan,
  clampToHours,
  eventSpan,
  layoutEvents,
  pageDate,
  spanToEvent,
  visibleDates,
  type CalendarEvent,
  type EventCalendarView,
} from "./event-calendar-model.js";

const event = (value: string, start: string, end: string): CalendarEvent => ({
  value,
  title: value,
  start,
  end,
});
const at = (value: string, start: string, end: string) =>
  event(value, `2026-07-14T${start}`, `2026-07-14T${end}`);

function layout(
  events: CalendarEvent[],
  view: EventCalendarView = "week",
  hours = { start: 0, end: 24 },
) {
  const warn = vi.fn();
  const result = layoutEvents(warn, events, { view, date: "2026-07-14", weekStart: 1, hours });
  return { ...result, warn };
}

describe("event calendar model", () => {
  it("lists the days of each view from the locale's first weekday", () => {
    expect(visibleDates("day", "2026-07-14", 1).map(({ date }) => date)).toEqual(["2026-07-14"]);
    const monday = visibleDates("week", "2026-07-14", 1);
    expect([monday[0]!.date, monday[6]!.date]).toEqual(["2026-07-13", "2026-07-19"]);
    const sunday = visibleDates("week", "2026-07-14", 7);
    expect([sunday[0]!.date, sunday[6]!.date]).toEqual(["2026-07-12", "2026-07-18"]);
    // A week that starts on the date itself, and one that ends on it.
    expect(visibleDates("week", "2026-07-12", 7)[0]!.date).toBe("2026-07-12");
    expect(visibleDates("week", "2026-07-12", 1)[6]!.date).toBe("2026-07-12");
    const month = visibleDates("month", "2026-07-14", 1);
    expect(month).toHaveLength(35);
    expect(month[0]).toEqual({ date: "2026-06-29", outsideMonth: true });
  });

  it("pages by the view and stays in the next month", () => {
    expect(pageDate("day", "2026-07-31", 1)).toBe("2026-08-01");
    expect(pageDate("week", "2026-07-14", -1)).toBe("2026-07-07");
    expect(pageDate("month", "2026-01-31", 1)).toBe("2026-02-28");
  });

  it("reads and writes times without shifting them", () => {
    for (const sample of [at("a", "10:05", "11:20"), event("b", "2026-02-27", "2026-03-01")]) {
      expect(spanToEvent(sample, eventSpan(sample)!)).toEqual(sample);
    }
    expect(eventSpan(at("a", "11:00", "10:00"))).toBeNull();
    expect(eventSpan(event("a", "2026-07-14", "2026-07-14T10:00"))).toBeNull();
    expect(eventSpan(event("a", "2026-02-30", "2026-03-01"))).toBeNull();
  });

  it("puts overlapping events side by side and gives a lone event the full width", () => {
    const { segments } = layout([
      at("a", "09:00", "11:00"),
      at("b", "10:00", "12:00"),
      at("c", "11:00", "12:00"),
      at("d", "13:00", "14:00"),
    ]);
    const places = segments.get("2026-07-14")!.map((s) => [s.event.value, s.lane, s.lanes]);
    expect(places).toEqual([
      ["a", 0, 2],
      ["b", 1, 2],
      ["c", 0, 2],
      ["d", 0, 1],
    ]);
  });

  it("keeps a long event in one row across its days", () => {
    const { segments, order } = layout([
      event("trip", "2026-07-14", "2026-07-16"),
      event("fair", "2026-07-13", "2026-07-14"),
      event("late", "2026-07-16", "2026-07-16"),
    ]);
    const row = (date: string) => segments.get(date)!.map((s) => [s.event.value, s.lane]);
    expect(row("2026-07-13")).toEqual([["fair", 0]]);
    expect(row("2026-07-14")).toEqual([
      ["fair", 0],
      ["trip", 1],
    ]);
    expect(row("2026-07-16")).toEqual([
      ["late", 0],
      ["trip", 1],
    ]);
    expect(order).toEqual(["fair", "trip", "late"]);
    const trip = [...segments.values()].flat().filter((s) => s.event.value === "trip");
    expect(trip.map((s) => [s.primary, s.continuesBefore, s.continuesAfter])).toEqual([
      [true, false, true],
      [false, true, true],
      [false, true, false],
    ]);
  });

  it("splits an event that passes midnight", () => {
    const night = event("night", "2026-07-14T22:00", "2026-07-15T02:00");
    const { segments } = layout([night]);
    expect(segments.get("2026-07-14")![0]).toMatchObject({ top: 22 / 24, bottom: 1, timed: true });
    expect(segments.get("2026-07-15")![0]).toMatchObject({
      top: 0,
      bottom: 2 / 24,
      primary: false,
    });
    expect(segments.get("2026-07-16")).toEqual([]);
  });

  it("grows the hours to fit an event outside them", () => {
    const work = { start: 9, end: 17 };
    expect(layout([at("a", "10:00", "11:00")], "week", work).hours).toEqual(work);
    expect(layout([at("a", "07:30", "19:10")], "week", work).hours).toEqual({ start: 7, end: 20 });
    // The month has no axis to grow.
    expect(layout([at("a", "07:30", "19:10")], "month", work).hours).toEqual(work);
  });

  it("shows an event with no length, also at midnight", () => {
    const { segments } = layout([at("a", "00:00", "00:00")]);
    expect(segments.get("2026-07-14")).toHaveLength(1);
    expect(segments.get("2026-07-13")).toHaveLength(0);
  });

  it("skips malformed and repeated events with a warning", () => {
    const { order, warn } = layout([
      at("a", "09:00", "10:00"),
      at("a", "11:00", "12:00"),
      event("b", "soon", "later"),
    ]);
    expect(order).toEqual(["a"]);
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it("moves an event whole and never resizes it away", () => {
    const span = eventSpan(at("a", "10:00", "11:00"))!;
    const { start, end } = changeSpan(span, "move", 30, 15);
    expect([start - span.start, end - span.end]).toEqual([30, 30]);
    expect(changeSpan(span, "end", -600, 15).end).toBe(span.start + 15);
    expect(changeSpan(span, "start", 600, 15).start).toBe(span.end - 15);
    const day = eventSpan(event("b", "2026-07-14", "2026-07-15"))!;
    expect(changeSpan(day, "end", -5000, 15).end - day.start).toBe(1440);
  });

  it("keeps a dragged event inside the hours on show", () => {
    const span = eventSpan(at("a", "10:00", "11:00"))!;
    const hours = { start: 8, end: 18 };
    expect(clampToHours(-600, span, "move", hours)).toBe(-120);
    expect(clampToHours(600, span, "move", hours)).toBe(420);
    expect(clampToHours(-600, span, "start", hours)).toBe(-120);
    expect(clampToHours(600, span, "end", hours)).toBe(420);
  });
});
