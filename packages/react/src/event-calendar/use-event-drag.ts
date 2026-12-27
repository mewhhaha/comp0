import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import {
  changeSpan,
  clampToHours,
  dayMinutes,
  type EventChange,
  type EventSegment,
  type EventSpan,
  type HourRange,
} from "./event-calendar-model.js";
import type { ElementMap } from "./event-calendar-shared.js";

/** How far a mouse moves before a press becomes a drag. */
const dragDistance = 4;
/** How long a finger rests on an event before it picks it up; moving sooner scrolls. */
const holdTime = 400;
const holdDistance = 10;

export type EventDraft = { value: string; span: EventSpan; hours: HourRange };

type Place = { day: number; minutes: number };

type Session = {
  active: boolean;
  /** Ends the session and drops its listeners. */
  stop: () => void;
};

type Rect = Pick<DOMRect, "left" | "right" | "top" | "bottom">;

function distanceTo(rect: Rect, x: number, y: number) {
  const across = Math.max(rect.left - x, 0, x - rect.right);
  const down = Math.max(rect.top - y, 0, y - rect.bottom);
  return Math.hypot(across, down);
}

/**
 * Dragging an event to another time, or one of its edges. The listeners sit on the document
 * because an event dragged to another day is rendered inside that day, which replaces the
 * element the pointer went down on.
 */
export function useEventDrag({
  days,
  axes,
  hours,
  step,
  onDrop,
}: {
  days: ElementMap;
  axes: ElementMap;
  hours: HourRange;
  step: number;
  onDrop: (segment: EventSegment, span: EventSpan) => void;
}) {
  const session = useRef<Session | null>(null);
  const [draft, setDraft] = useState<EventDraft | null>(null);

  // The events can change while one is dragged, and a drop must not undo that.
  const dropRef = useRef(onDrop);
  useLayoutEffect(() => {
    dropRef.current = onDrop;
  });
  useEffect(() => () => session.current?.stop(), []);

  const locate = (x: number, y: number): Place | null => {
    let nearest: string | undefined;
    let best = Infinity;
    for (const [date, element] of days.entries()) {
      const distance = distanceTo(element.getBoundingClientRect(), x, y);
      if (distance >= best) continue;
      best = distance;
      nearest = date;
    }
    if (nearest === undefined) return null;
    const axis = axes.get(nearest)?.getBoundingClientRect();
    let minutes = 0;
    if (axis && axis.height > 0) {
      const fraction = Math.min(Math.max((y - axis.top) / axis.height, 0), 1);
      minutes = fraction * (hours.end - hours.start) * 60;
    }
    return { day: dayMinutes(nearest), minutes };
  };

  const startDrag = (
    event: PointerEvent<HTMLElement>,
    segment: EventSegment,
    change: EventChange,
  ) => {
    if (event.button !== 0 || !event.isPrimary) return;
    const from = locate(event.clientX, event.clientY);
    if (!from) return;
    session.current?.stop();

    const { pointerId, clientX, clientY } = event;
    const element = event.currentTarget;
    const { ownerDocument } = element;
    const held = event.pointerType === "touch" && change === "move";
    const listeners = new AbortController();
    const { signal } = listeners;
    let span = segment.span;
    let hold: ReturnType<typeof setTimeout> | undefined;

    const current: Session = {
      active: false,
      stop() {
        clearTimeout(hold);
        listeners.abort();
        if (session.current === current) session.current = null;
      },
    };
    session.current = current;

    const pickUp = () => {
      current.active = true;
      setDraft({ value: segment.event.value, span, hours });
    };
    const cancel = () => {
      current.stop();
      setDraft(null);
    };
    if (held) hold = setTimeout(pickUp, holdTime);

    ownerDocument.addEventListener(
      "pointermove",
      (move) => {
        if (move.pointerId !== pointerId) return;
        if (!current.active) {
          const distance = Math.hypot(move.clientX - clientX, move.clientY - clientY);
          if (held && distance > holdDistance) current.stop();
          if (held || distance < dragDistance) return;
          pickUp();
        }
        const to = locate(move.clientX, move.clientY);
        if (!to) return;
        let minutes = 0;
        if (segment.timed) {
          minutes = Math.round((to.minutes - from.minutes) / step) * step;
          minutes = clampToHours(minutes, segment.span, change, hours);
        }
        // An edge on the time axis stays in its day, where the pointer can show its time.
        if (!segment.timed || change === "move") minutes += to.day - from.day;
        const next = changeSpan(segment.span, change, minutes, step);
        if (next.start === span.start && next.end === span.end) return;
        span = next;
        setDraft({ value: segment.event.value, span, hours });
      },
      { signal },
    );
    ownerDocument.addEventListener(
      "pointerup",
      (up) => {
        if (up.pointerId !== pointerId) return;
        const dropped = current.active;
        cancel();
        if (!dropped) return;
        swallowClick(ownerDocument);
        if (span !== segment.span) dropRef.current(segment, span);
      },
      { signal },
    );
    ownerDocument.addEventListener(
      "pointercancel",
      (cancelled) => {
        if (cancelled.pointerId === pointerId) cancel();
      },
      { signal },
    );
    ownerDocument.addEventListener(
      "keydown",
      (press) => {
        if (press.key !== "Escape" || !current.active) return;
        press.preventDefault();
        press.stopPropagation();
        cancel();
        // The button is still down, and letting go of it would click the event.
        ownerDocument.addEventListener("pointerup", () => swallowClick(ownerDocument), {
          once: true,
        });
      },
      { signal, capture: true },
    );
    // A held finger would otherwise scroll the page or open the context menu.
    const block = (blocked: Event) => {
      if (current.active) blocked.preventDefault();
    };
    // The finger's events keep going to this element, even after a move replaces it.
    element.addEventListener("touchmove", block, { signal, passive: false });
    ownerDocument.addEventListener("contextmenu", block, { signal });
  };

  return { draft, startDrag };
}

/** Drops the click that follows a drag, so letting go does not also open the event. */
function swallowClick(ownerDocument: Document) {
  const listeners = new AbortController();
  ownerDocument.addEventListener(
    "click",
    (click) => {
      click.preventDefault();
      click.stopPropagation();
    },
    { capture: true, once: true, signal: listeners.signal },
  );
  setTimeout(() => listeners.abort(), 0);
}
