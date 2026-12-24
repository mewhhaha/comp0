import { act, useState, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { expectNoAxeViolations } from "../../test/axe.js";
import { cleanupRoots, render } from "../../test/render.js";
import {
  EventCalendar,
  EventCalendarDay,
  EventCalendarDayLabel,
  EventCalendarEvent,
  EventCalendarEvents,
  EventCalendarGrid,
  EventCalendarHeader,
  EventCalendarNext,
  EventCalendarPrevious,
  EventCalendarResizeHandle,
  type CalendarEvent,
  type EventCalendarView,
} from "./index.js";

const events: CalendarEvent[] = [
  { value: "standup", title: "Standup", start: "2026-07-13T09:00", end: "2026-07-13T10:00" },
  { value: "review", title: "Review", start: "2026-07-14T10:00", end: "2026-07-14T12:00" },
  { value: "lunch", title: "Lunch", start: "2026-07-14T12:00", end: "2026-07-14T13:00" },
  { value: "trip", title: "Trip", start: "2026-07-15", end: "2026-07-16" },
];

const hourHeight = 20;

type FixtureProps = {
  view?: EventCalendarView;
  value?: CalendarEvent[];
  readOnly?: boolean;
  onChange?: (value: readonly CalendarEvent[]) => void;
  onEventChange?: (event: CalendarEvent) => void;
  onOpen?: (value: string) => void;
};

function Fixture({ onOpen, ...props }: FixtureProps) {
  const event = ({ value, title }: CalendarEvent) => (
    <EventCalendarEvent
      onClick={() => onOpen?.(value)}
      style={{
        position: props.view === "month" ? "relative" : "absolute",
        display: "block",
        insetInline: 0,
        top: "calc(var(--comp0-event-start) * 100%)",
        height: "calc((var(--comp0-event-end) - var(--comp0-event-start)) * 100%)",
        minHeight: 20,
        padding: 0,
      }}
    >
      {title}
      <EventCalendarResizeHandle
        data-testid={`resize-${value}`}
        style={{ position: "absolute", insetInline: 0, bottom: 0, height: 6 }}
      />
    </EventCalendarEvent>
  );
  let dayEvents: ReactNode = (
    <>
      <EventCalendarEvents type="all-day" style={{ position: "relative", height: 24 }}>
        {event}
      </EventCalendarEvents>
      <EventCalendarEvents type="timed" style={{ position: "relative", height: 24 * hourHeight }}>
        {event}
      </EventCalendarEvents>
    </>
  );
  if (props.view === "month") {
    dayEvents = <EventCalendarEvents style={{ minHeight: 60 }}>{event}</EventCalendarEvents>;
  }
  return (
    <EventCalendar locale="en-GB" defaultDate="2026-07-14" defaultValue={events} {...props}>
      <EventCalendarPrevious />
      <EventCalendarHeader />
      <EventCalendarNext />
      <EventCalendarGrid
        style={{ display: "grid", gridTemplateColumns: "repeat(7, 80px)", position: "relative" }}
      >
        {({ date }) => (
          <EventCalendarDay date={date}>
            <EventCalendarDayLabel />
            {dayEvents}
          </EventCalendarDay>
        )}
      </EventCalendarGrid>
    </EventCalendar>
  );
}

const button = (name: RegExp) => page.getByRole("button", { name });
const focusOn = async (name: RegExp) =>
  act(async () => (button(name).element() as HTMLElement).focus());
const dayOf = (name: RegExp) =>
  button(name).element().closest("[data-comp0=event-calendar-day]")!.getAttribute("data-value");
const selector = (value: string) => `button[data-value=${value}]`;

describe("event calendar", () => {
  afterEach(cleanupRoots);

  it.each(["week", "month", "day"] as const)(
    "has no axe violations in the %s view",
    async (view) => {
      const { container } = render(<Fixture view={view} />);
      await expectNoAxeViolations(container);
    },
  );

  it("names events with their time, and shows a long one as a single button", async () => {
    render(<Fixture />);
    await expect.element(button(/^Review, 10:00.12:00$/)).toBeVisible();
    await expect.element(button(/^Trip, .*15.*16 July 2026$/)).toBeVisible();
    expect(document.querySelectorAll("[data-value=trip]")).toHaveLength(2);
    const group = page.getByRole("group", { name: /^Tuesday,? 14 July 2026$/ });
    expect(group.element().contains(button(/^Review/).element())).toBe(true);
  });

  it("is one tab stop whose arrow keys follow time and days", async () => {
    render(<Fixture />);
    await focusOn(/^Next/);
    await userEvent.tab();
    await expect.element(button(/^Standup/)).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(button(/^Review/)).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(button(/^Lunch/)).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(button(/^Trip/)).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(button(/^Trip/)).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect.element(button(/^Standup/)).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect.element(button(/^Trip/)).toHaveFocus();
    expect(
      document.querySelectorAll("[data-comp0=event-calendar-event][tabindex='0']"),
    ).toHaveLength(1);
  });

  it("moves with Alt and an arrow, keeps focus, and says where the event went", async () => {
    const onEventChange = vi.fn();
    render(<Fixture onEventChange={onEventChange} />);
    await focusOn(/^Review/);
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await expect.element(button(/^Review, 10:15.12:15$/)).toHaveFocus();
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}");
    await expect.element(button(/^Review/)).toHaveFocus();
    expect(dayOf(/^Review/)).toBe("2026-07-15");
    await expect
      .poll(() => page.getByRole("status").element().textContent)
      .toMatch(/^Review, Wednesday.*15 July 2026.*10:15.12:15$/);
    await userEvent.keyboard("{Alt>}{Shift>}{ArrowUp}{/Shift}{/Alt}");
    expect(onEventChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ start: "2026-07-15T10:15", end: "2026-07-15T12:00" }),
    );
  });

  it("follows an event the keyboard moves to another week", async () => {
    render(<Fixture />);
    await focusOn(/^Standup/);
    await userEvent.keyboard("{Alt>}{ArrowLeft}{/Alt}");
    await expect.element(button(/^Standup/)).toHaveFocus();
    expect(dayOf(/^Standup/)).toBe("2026-07-12");
  });

  it("moves by days and weeks in the month view", async () => {
    render(<Fixture view="month" />);
    await focusOn(/^Trip/);
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await expect.element(button(/^Trip, .*22.*23 July 2026$/)).toHaveFocus();
    await userEvent.keyboard("{Alt>}{Shift>}{ArrowRight}{/Shift}{/Alt}");
    await expect.element(button(/^Trip, .*22.*24 July 2026$/)).toHaveFocus();
  });

  it("drags an event to another day and time without clicking it", async () => {
    const onChange = vi.fn();
    const onOpen = vi.fn();
    render(<Fixture onChange={onChange} onOpen={onOpen} />);
    await commands.pointerSequence([
      { type: "move", selector: selector("review") },
      { type: "down" },
      // Two days on and one and a half hours later.
      {
        type: "move",
        selector: selector("review"),
        x: 40 + 160,
        y: 20 + 1.5 * hourHeight,
        steps: 8,
      },
    ]);
    await expect.element(button(/^Review, 11:30.13:30$/)).toHaveAttribute("data-dragging");
    expect(onChange).not.toHaveBeenCalled();
    await commands.pointerSequence([{ type: "up" }]);
    expect(onChange).toHaveBeenCalledOnce();
    expect(onChange.mock.lastCall![0][1]).toMatchObject({
      start: "2026-07-16T11:30",
      end: "2026-07-16T13:30",
    });
    expect(onOpen).not.toHaveBeenCalled();
    await expect.element(button(/^Review/)).toHaveFocus();
    await userEvent.click(button(/^Review/));
    expect(onOpen).toHaveBeenCalledExactlyOnceWith("review");
  });

  it("keeps changes that arrive while an event is dragged", async () => {
    const onChange = vi.fn();
    const added = { value: "demo", title: "Demo", start: "2026-07-17", end: "2026-07-17" };
    const { rerender } = render(<Fixture value={events} onChange={onChange} />);
    await commands.pointerSequence([
      { type: "move", selector: selector("review") },
      { type: "down" },
      { type: "move", selector: selector("review"), x: 40, y: 20 + 2 * hourHeight, steps: 6 },
    ]);
    rerender(<Fixture value={[...events, added]} onChange={onChange} />);
    await commands.pointerSequence([{ type: "up" }]);
    await expect.poll(() => onChange.mock.calls.length).toBe(1);
    expect(onChange.mock.calls[0]![0]).toContainEqual(added);
  });

  it("resizes from the handle and keeps a minimum length", async () => {
    const onEventChange = vi.fn();
    render(<Fixture onEventChange={onEventChange} />);
    const handle = "[data-testid=resize-review]";
    await commands.pointerSequence([
      { type: "move", selector: handle },
      { type: "down" },
      { type: "move", selector: handle, y: 3 - hourHeight, steps: 4 },
      { type: "up" },
    ]);
    expect(onEventChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ start: "2026-07-14T10:00", end: "2026-07-14T11:00" }),
    );
    await commands.pointerSequence([
      { type: "move", selector: handle },
      { type: "down" },
      { type: "move", selector: handle, y: -200, steps: 4 },
      { type: "up" },
    ]);
    expect(onEventChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ start: "2026-07-14T10:00", end: "2026-07-14T10:15" }),
    );
  });

  it("puts an event back when Escape cancels a drag", async () => {
    const onChange = vi.fn();
    const onOpen = vi.fn();
    render(<Fixture onChange={onChange} onOpen={onOpen} />);
    await commands.pointerSequence([
      { type: "move", selector: selector("review") },
      { type: "down" },
      { type: "move", selector: selector("review"), x: 120, steps: 4 },
    ]);
    await expect.poll(() => dayOf(/^Review/)).toBe("2026-07-15");
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => dayOf(/^Review/)).toBe("2026-07-14");
    await commands.pointerSequence([{ type: "up" }]);
    expect(onChange).not.toHaveBeenCalled();
    expect(onOpen).not.toHaveBeenCalled();
  });

  it("drags a long event by the day it was picked up on", async () => {
    const onEventChange = vi.fn();
    render(<Fixture onEventChange={onEventChange} />);
    const copy = "div[data-value=trip]";
    await commands.pointerSequence([
      { type: "move", selector: copy },
      { type: "down" },
      { type: "move", selector: copy, x: 120, steps: 4 },
      { type: "up" },
    ]);
    expect(onEventChange).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ start: "2026-07-16", end: "2026-07-17" }),
    );
  });

  it("stays put when read-only", async () => {
    const onChange = vi.fn();
    render(<Fixture readOnly onChange={onChange} />);
    await focusOn(/^Review/);
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await commands.pointerSequence([
      { type: "move", selector: selector("review") },
      { type: "down" },
      { type: "move", selector: selector("review"), x: 120, steps: 4 },
      { type: "up" },
    ]);
    expect(onChange).not.toHaveBeenCalled();
    expect(document.querySelector("[data-testid=resize-review]")).toBeNull();
    expect(
      button(/^Review/)
        .element()
        .hasAttribute("aria-keyshortcuts"),
    ).toBe(false);
  });

  it("puts focus back on a neighbour when the focused event is deleted", async () => {
    function Host() {
      const [all, setAll] = useState(events);
      return (
        <Fixture
          value={all}
          onOpen={(value) => setAll((current) => current.filter((event) => event.value !== value))}
        />
      );
    }
    render(<Host />);
    await focusOn(/^Review/);
    await userEvent.keyboard("{Enter}");
    await expect.element(button(/^Standup/)).toHaveFocus();
  });

  it("pages by week and says which one it shows", async () => {
    render(<Fixture />);
    await expect.element(page.getByRole("group", { name: /^13.{1,3}19 July 2026$/ })).toBeVisible();
    await userEvent.click(button(/^Next week$/));
    await expect.element(page.getByRole("group", { name: /^20.{1,3}26 July 2026$/ })).toBeVisible();
    await expect.element(button(/^Next week$/)).toHaveFocus();
  });
});
