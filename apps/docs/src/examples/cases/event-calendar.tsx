import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/16/solid";
import {
  EventCalendar,
  EventCalendarDay,
  EventCalendarDayLabel,
  EventCalendarEvent,
  EventCalendarEvents,
  EventCalendarGrid,
  EventCalendarHeader,
  EventCalendarHours,
  EventCalendarNext,
  EventCalendarPrevious,
  EventCalendarResizeHandle,
  EventCalendarWeekdays,
  Input,
  Label,
  Radio,
  RadioGroup,
  TextField,
  type CalendarEvent,
  type EventCalendarView,
} from "@comp0/react";

type Sailing = CalendarEvent & { crew: "deck" | "kitchen" };

const starting: Sailing[] = [
  {
    value: "briefing",
    title: "Crew briefing",
    start: "2026-07-13T09:00",
    end: "2026-07-13T10:00",
    crew: "deck",
  },
  {
    value: "drill",
    title: "Safety drill",
    start: "2026-07-14T10:00",
    end: "2026-07-14T12:00",
    crew: "deck",
  },
  {
    value: "menu",
    title: "Menu plan",
    start: "2026-07-14T11:00",
    end: "2026-07-14T12:30",
    crew: "kitchen",
  },
  {
    value: "stores",
    title: "Load stores",
    start: "2026-07-16T13:00",
    end: "2026-07-16T15:00",
    crew: "kitchen",
  },
  { value: "dock", title: "Dry dock", start: "2026-07-15", end: "2026-07-17", crew: "deck" },
];

const views: { value: EventCalendarView; label: string }[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

function SailingEvent({ sailing, onOpen }: { sailing: Sailing; onOpen: () => void }) {
  return (
    <EventCalendarEvent
      data-crew={sailing.crew}
      onClick={onOpen}
      className="relative row-start-[calc(var(--comp0-event-lane)+1)] min-h-6 w-full cursor-grab touch-manipulation overflow-hidden rounded-md border-l-4 border-teal-600 bg-teal-100 px-1 py-0.5 text-left text-xs font-medium text-teal-950 data-continues-after:rounded-r-none data-continues-before:rounded-l-none data-continues-before:border-l-0 data-dragging:cursor-grabbing data-dragging:opacity-70 in-data-[type=timed]:absolute in-data-[type=timed]:top-[calc(var(--comp0-event-start)*100%)] in-data-[type=timed]:left-[calc(var(--comp0-event-lane)/var(--comp0-event-lanes)*100%)] in-data-[type=timed]:h-[calc((var(--comp0-event-end)-var(--comp0-event-start))*100%)] in-data-[type=timed]:w-[calc(100%/var(--comp0-event-lanes))] data-[crew=kitchen]:border-amber-600 data-[crew=kitchen]:bg-amber-100 data-[crew=kitchen]:text-amber-950 dark:bg-teal-900 dark:text-teal-50 dark:data-[crew=kitchen]:bg-amber-900 dark:data-[crew=kitchen]:text-amber-50"
    >
      <span className="wrap-break-word">{sailing.title}</span>
      <EventCalendarResizeHandle className="absolute inset-y-0 right-0 w-2 cursor-ew-resize in-data-[type=timed]:inset-x-0 in-data-[type=timed]:top-auto in-data-[type=timed]:h-2 in-data-[type=timed]:w-auto in-data-[type=timed]:cursor-ns-resize" />
    </EventCalendarEvent>
  );
}

export function Example() {
  const [sailings, setSailings] = useState<readonly Sailing[]>(starting);
  const [view, setView] = useState<EventCalendarView>("week");
  const [openValue, setOpenValue] = useState("drill");
  const open = sailings.find(({ value }) => value === openValue);
  const change = (next: Partial<Sailing>) =>
    setSailings((all) => all.map((one) => (one.value === openValue ? { ...one, ...next } : one)));

  const event = (sailing: Sailing) => (
    <SailingEvent sailing={sailing} onOpen={() => setOpenValue(sailing.value)} />
  );

  return (
    <EventCalendar
      as="div"
      value={sailings}
      onChange={setSailings}
      view={view}
      defaultDate="2026-07-14"
      startHour={8}
      endHour={16}
      locale="en-GB"
      className="grid w-full max-w-3xl grid-cols-1 gap-3 text-sm text-zinc-900 dark:text-zinc-100"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <EventCalendarPrevious className="grid size-10 place-items-center rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <ChevronLeftIcon className="size-4 rtl:-scale-x-100" />
          </EventCalendarPrevious>
          <EventCalendarNext className="grid size-10 place-items-center rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <ChevronRightIcon className="size-4 rtl:-scale-x-100" />
          </EventCalendarNext>
          <EventCalendarHeader className="text-base font-semibold" />
        </div>
        <RadioGroup
          aria-label="View"
          value={view}
          onChange={setView}
          className="flex rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800"
        >
          {views.map(({ value, label }) => (
            <Radio
              key={value}
              value={value}
              className="flex min-h-8 cursor-pointer items-center rounded-md px-3 font-medium text-zinc-700 outline-offset-2 outline-zinc-500 data-checked:bg-zinc-900 data-checked:text-white data-focus-visible:outline-2 dark:text-zinc-300 dark:outline-zinc-300 dark:data-checked:bg-zinc-100 dark:data-checked:text-zinc-950 forced-colors:data-checked:bg-[Highlight] forced-colors:data-checked:text-[HighlightText] forced-colors:data-checked:forced-color-adjust-none"
            >
              {label}
            </Radio>
          ))}
        </RadioGroup>
      </div>
      <div className="overflow-x-auto rounded-xl border border-zinc-950/10 bg-white dark:border-white/10 dark:bg-zinc-900">
        {view === "month" && (
          <div className="min-w-3xl">
            <EventCalendarWeekdays className="grid grid-cols-7 border-b border-zinc-950/10 text-zinc-600 dark:border-white/10 dark:text-zinc-400 [&>span]:p-2" />
            <EventCalendarGrid className="grid grid-cols-7">
              {({ date }) => (
                <EventCalendarDay
                  date={date}
                  className="grid min-h-24 min-w-0 content-start gap-1 border-b border-zinc-950/10 py-1 not-nth-[7n]:border-r data-outside-month:bg-zinc-50 dark:border-white/10 dark:data-outside-month:bg-zinc-950"
                >
                  <EventCalendarDayLabel className="px-2" />
                  <EventCalendarEvents className="grid content-start gap-0.5">
                    {event}
                  </EventCalendarEvents>
                </EventCalendarDay>
              )}
            </EventCalendarGrid>
          </div>
        )}
        {view !== "month" && (
          <div
            data-view={view}
            className="grid grid-rows-[auto_auto_26rem] data-[view=day]:grid-cols-[3.5rem_1fr] data-[view=week]:min-w-3xl data-[view=week]:grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]"
          >
            <EventCalendarHours className="relative row-start-3 text-xs text-zinc-600 dark:text-zinc-400 [&>span]:absolute [&>span]:top-[calc(var(--comp0-event-calendar-hour)*100%)] [&>span]:right-2" />
            <EventCalendarGrid className="col-start-2 -col-end-1 row-span-full grid grid-cols-subgrid grid-rows-subgrid">
              {({ date }) => (
                <EventCalendarDay
                  date={date}
                  className="row-span-full grid grid-rows-subgrid border-l border-zinc-950/10 dark:border-white/10"
                >
                  <EventCalendarDayLabel className="p-2 font-medium" />
                  <EventCalendarEvents
                    type="all-day"
                    className="grid min-h-7 content-start gap-0.5 border-b border-zinc-950/10 pb-0.5 dark:border-white/10"
                  >
                    {event}
                  </EventCalendarEvents>
                  <EventCalendarEvents
                    type="timed"
                    className="relative bg-[repeating-linear-gradient(to_bottom,var(--color-zinc-200)_0_1px,transparent_1px_calc(100%/var(--comp0-event-calendar-hours)))] dark:bg-[repeating-linear-gradient(to_bottom,var(--color-zinc-800)_0_1px,transparent_1px_calc(100%/var(--comp0-event-calendar-hours)))]"
                  >
                    {event}
                  </EventCalendarEvents>
                </EventCalendarDay>
              )}
            </EventCalendarGrid>
          </div>
        )}
      </div>
      {open && (
        <fieldset className="flex flex-wrap items-end gap-3">
          <legend className="mb-2 font-semibold">{open.title}</legend>
          {(["start", "end"] as const).map((edge) => (
            <TextField
              key={edge}
              as="div"
              value={open[edge]}
              onChange={(value) => value && change({ [edge]: value })}
            >
              <Label className="mb-1 block">{edge === "start" ? "Starts" : "Ends"}</Label>
              <Input
                type={open.start.includes("T") ? "datetime-local" : "date"}
                max={edge === "start" ? open.end : undefined}
                min={edge === "end" ? open.start : undefined}
                className="min-h-10 rounded-lg border border-zinc-500 bg-white px-2 dark:bg-zinc-900"
              />
            </TextField>
          ))}
        </fieldset>
      )}
    </EventCalendar>
  );
}
