import { component, p, prop } from "../define.js";

export default component({
  slug: "event-calendar",
  title: "Event Calendar",
  group: "navigation",
  summary: "Events on a day, a week or a month, which people move and resize.",
  analogy: "Like a planner on the wall whose sticky notes stretch.",
  whenToUse:
    "Use it for schedules, bookings and shifts. To pick a date use Calendar, and for a history of what happened use Timeline.",
  steps: {
    main: "Pass your events as value, then render an EventCalendarDay for each day of EventCalendarGrid.",
    supporting:
      "In each day, show all-day events and timed events in their own EventCalendarEvents. The month view needs only one.",
    behavior:
      "Place timed events with the --comp0-event variables, save changes in onEventChange, and open an event on click.",
    code: '<EventCalendarEvent\n  onClick={() => open(event.value)}\n  style={{\n    position: "absolute",\n    top: "calc(var(--comp0-event-start) * 100%)",\n    height: "calc((var(--comp0-event-end) - var(--comp0-event-start)) * 100%)",\n    left: "calc(var(--comp0-event-lane) / var(--comp0-event-lanes) * 100%)",\n    width: "calc(100% / var(--comp0-event-lanes))",\n  }}\n/>;',
  },
  imports: [
    "EventCalendar",
    "EventCalendarDay",
    "EventCalendarDayLabel",
    "EventCalendarEvent",
    "EventCalendarEvents",
    "EventCalendarGrid",
    "EventCalendarHeader",
    "EventCalendarHours",
    "EventCalendarNext",
    "EventCalendarPrevious",
    "EventCalendarResizeHandle",
    "EventCalendarToday",
    "EventCalendarWeekdays",
  ],
  snippet:
    '<EventCalendar view="month" defaultValue={events}><EventCalendarPrevious /><EventCalendarHeader /><EventCalendarNext /><EventCalendarGrid>{({ date }) => <EventCalendarDay date={date}><EventCalendarDayLabel /><EventCalendarEvents>{() => <EventCalendarEvent />}</EventCalendarEvents></EventCalendarDay>}</EventCalendarGrid></EventCalendar>',
  parts: [
    p("EventCalendar", "root", "Owns the events and the period on show.", false, false, [
      prop(
        "value / defaultValue",
        "readonly CalendarEvent[]",
        "Events with a value, title, start and end. Dates make an all-day event that includes its last day; YYYY-MM-DDTHH:mm makes a timed one. Set readOnly on an event to keep it in place.",
      ),
      prop("onChange", "(value: readonly CalendarEvent[]) => void", "Receives every event."),
      prop("onEventChange", "(event: CalendarEvent) => void", "Receives just the changed event."),
      prop("view", '"day" | "week" | "month"', "How much to show. Defaults to week."),
      prop("date / defaultDate", "string", "A day in the period on show. Defaults to today."),
      prop("onDateChange", "(date: string) => void", "Receives the date after paging."),
      prop(
        "startHour / endHour",
        "number",
        "The hours on the time axis, which grows to fit events outside them.",
      ),
      prop("step", "number", "Minutes in one step of a move or resize. Defaults to 15."),
      prop("locale", "string", "Names, times and the first day of the week."),
      prop("readOnly", "boolean", "Shows the events without letting people change them."),
      prop("as", "ElementType", "Renders a wrapper element; there is no DOM without it."),
    ]),
    p("EventCalendarPrevious", "trigger", "Shows the period before.", true, true, [
      prop("aria-label", "string", 'Defaults to the English "Previous" and the view.'),
    ]),
    p("EventCalendarNext", "trigger", "Shows the period after.", true, true, [
      prop("aria-label", "string", 'Defaults to the English "Next" and the view.'),
    ]),
    p("EventCalendarToday", "trigger", "Shows the period that holds today.", true, true),
    p("EventCalendarHeader", "label", "Names the period on show, and the grid.", true, false, [
      prop("children", "(label: string) => ReactNode", "Custom content from the localized name."),
    ]),
    p("EventCalendarWeekdays", "label", "Weekday names above the month view.", true, true),
    p("EventCalendarHours", "label", "Hours beside the time axis.", true, true),
    p("EventCalendarGrid", "region", "The days on show.", true, false, [
      prop("children", "(day: EventCalendarDate) => ReactNode", "Renders one day."),
    ]),
    p("EventCalendarDay", "region", "One day, named with its full date.", true, false, [
      prop("date", "string", "The day, from EventCalendarGrid."),
    ]),
    p("EventCalendarDayLabel", "label", "The day's visible number and weekday."),
    p("EventCalendarEvents", "region", "The day's events, or its time axis.", true, false, [
      prop(
        "type",
        '"all-day" | "timed"',
        "Which events to show. Leave it out in the month view for all of them.",
      ),
      prop("children", "(event: CalendarEvent) => ReactNode", "Renders one event."),
    ]),
    p("EventCalendarEvent", "item", "Button for one event; its children default to the title."),
    p("EventCalendarResizeHandle", "trigger", "Strip to drag one end by.", true, true, [
      prop("edge", '"start" | "end"', "Which end it moves. Defaults to end."),
    ]),
  ],
  keyboard: [
    { keys: ["Tab"], action: "Moves to the events, which are one stop, and out again." },
    { keys: ["ArrowDown"], action: "Moves to the next event in time." },
    { keys: ["ArrowUp"], action: "Moves to the event before." },
    { keys: ["ArrowRight"], action: "Moves to the closest event on the next day with one." },
    { keys: ["ArrowLeft"], action: "Moves to the closest event on the day before with one." },
    { keys: ["Home"], action: "Moves to the first event on show." },
    { keys: ["End"], action: "Moves to the last event on show." },
    { keys: ["Enter"], action: "Activates the event." },
    {
      keys: ["Alt", "ArrowDown"],
      action: "Moves the event later, or a week on in the month view.",
    },
    { keys: ["Alt", "ArrowUp"], action: "Moves the event earlier, or a week back." },
    { keys: ["Alt", "ArrowRight"], action: "Moves the event a day on." },
    { keys: ["Alt", "ArrowLeft"], action: "Moves the event a day back." },
    { keys: ["Shift", "Alt", "ArrowDown"], action: "Makes a timed event longer." },
    { keys: ["Shift", "Alt", "ArrowUp"], action: "Makes a timed event shorter." },
    { keys: ["Shift", "Alt", "ArrowRight"], action: "Makes an all-day event a day longer." },
    { keys: ["Shift", "Alt", "ArrowLeft"], action: "Makes an all-day event a day shorter." },
    { keys: ["Escape"], action: "Puts a dragged event back.", scope: "While dragging" },
  ],
  stateHooks: [
    { attribute: "[data-view]", on: "EventCalendar, EventCalendarGrid", meaning: "The view." },
    { attribute: "[data-current]", on: "EventCalendarDay", meaning: "The day is today." },
    {
      attribute: "[data-outside-month]",
      on: "EventCalendarDay",
      meaning: "The day belongs to the month before or after.",
    },
    { attribute: "[data-type]", on: "EventCalendarEvents", meaning: "all-day or timed." },
    {
      attribute: "[data-dragging]",
      on: "EventCalendarEvent",
      meaning: "The event is being moved.",
    },
    { attribute: "[data-readonly]", on: "EventCalendarEvent", meaning: "The event cannot move." },
    {
      attribute: "[data-continues-before]",
      on: "EventCalendarEvent",
      meaning: "The event started on an earlier day.",
    },
    {
      attribute: "[data-continues-after]",
      on: "EventCalendarEvent",
      meaning: "The event goes on after this day.",
    },
    { attribute: "[data-edge]", on: "EventCalendarResizeHandle", meaning: "start or end." },
    {
      attribute: "--comp0-event-start",
      on: "EventCalendarEvent",
      meaning: "Where a timed event starts on the axis, from 0 to 1.",
    },
    {
      attribute: "--comp0-event-end",
      on: "EventCalendarEvent",
      meaning: "Where a timed event ends on the axis, from 0 to 1.",
    },
    {
      attribute: "--comp0-event-lane",
      on: "EventCalendarEvent",
      meaning: "Its column among overlapping events, or its row in a stack, from 0.",
    },
    {
      attribute: "--comp0-event-lanes",
      on: "EventCalendarEvent",
      meaning: "How many columns or rows there are.",
    },
    {
      attribute: "--comp0-event-calendar-hour",
      on: "EventCalendarHours",
      meaning: "Where an hour sits on the axis, from 0 to 1. It is set on each span inside.",
    },
    {
      attribute: "--comp0-event-calendar-hours",
      on: "EventCalendarGrid",
      meaning: "How many hours the axis has.",
    },
  ],
  form: "EventCalendar creates no form values.",
  accessibility: [
    "Dragging needs an alternative that takes single taps (WCAG 2.5.7). Open an event on click and let people edit its times there, as the example does.",
    "Every event is named with its title and time, and sits in a group named with the full date.",
    "An event that spans days is one button on its first day. Its copies are hidden from screen readers.",
    "After a move the new time is announced, and focus stays on the event, even when it lands in another week.",
    "On a touch screen, hold an event to pick it up. A quick swipe still scrolls.",
    "Times are local wall time without a time zone. Convert them before you pass them in.",
  ],
  related: ["calendar", "timeline", "date-picker", "grid-list"],
});
