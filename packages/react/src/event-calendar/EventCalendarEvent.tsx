import {
  type ComponentProps,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { dataAttr, useComposedRefs } from "@comp0/core";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { useStoreSelector } from "../internal/value-store.js";
import { isLong, isResizable } from "./event-calendar-model.js";
import {
  spanLabel,
  useEventCalendarContext,
  useEventSegmentContext,
} from "./event-calendar-shared.js";

const moveKeys = "Alt+ArrowUp Alt+ArrowDown Alt+ArrowLeft Alt+ArrowRight";

export type EventCalendarEventProps = ComponentProps<"button"> & AsProp;

/**
 * One event: a button that a click or Enter activates, and that a drag or Alt with an arrow
 * key moves. Its name is the title and the time. An event that spans days is one button on
 * its first day in view, and a copy hidden from screen readers on the others.
 */
export function EventCalendarEvent({
  as,
  children,
  style,
  onBlur,
  onClick,
  onFocus,
  onKeyDown,
  onPointerDown,
  ref,
  ...props
}: EventCalendarEventProps) {
  const calendar = useEventCalendarContext("EventCalendarEvent");
  const segment = useEventSegmentContext("EventCalendarEvent");
  const { event, span, primary, timed } = segment;
  const { value } = event;
  const { order } = calendar.layout;
  const isStop = useStoreSelector(
    calendar.active,
    (active) => (order.includes(active) ? active : order[0]) === value,
  );
  const composedRef = useComposedRefs<HTMLButtonElement>(ref, (element) => {
    if (element && primary) return calendar.registerEvent(value, element);
  });

  const readOnly = calendar.readOnly || Boolean(event.readOnly);
  const time = spanLabel(calendar.locale, span, false);
  let keys: string | undefined;
  if (!readOnly) {
    keys = moveKeys;
    if (timed) keys += " Shift+Alt+ArrowUp Shift+Alt+ArrowDown";
    else if (isLong(span)) keys += " Shift+Alt+ArrowLeft Shift+Alt+ArrowRight";
  }
  const position = {
    "--comp0-event-start": timed ? segment.top : undefined,
    "--comp0-event-end": timed ? segment.bottom : undefined,
    "--comp0-event-lane": segment.lane,
    "--comp0-event-lanes": segment.lanes,
    userSelect: "none",
    WebkitTouchCallout: "none",
    ...style,
  } as CSSProperties;
  const state = {
    "data-value": value,
    "data-continues-before": dataAttr(segment.continuesBefore),
    "data-continues-after": dataAttr(segment.continuesAfter),
    "data-dragging": dataAttr(calendar.dragging === value),
    "data-readonly": dataAttr(readOnly),
  };
  const startMove = (press: PointerEvent<HTMLElement>) =>
    calendar.startDrag(press, segment, "move");

  if (!primary) {
    return (
      <div
        className={props.className}
        style={position}
        aria-hidden="true"
        data-comp0="event-calendar-event"
        {...state}
        onPointerDown={startMove}
        // The button this copies has the click handler, and takes focus when it is clicked.
        onClick={() => calendar.clickEvent(value)}
      >
        {children ?? event.title}
      </div>
    );
  }

  const native = as === undefined || as === "button";
  const Part = partElement(as, "button");
  return (
    <Part
      data-comp0="event-calendar-event"
      aria-label={time ? `${event.title}, ${time}` : event.title}
      aria-keyshortcuts={keys}
      {...props}
      ref={composedRef}
      type={native ? (props.type ?? "button") : undefined}
      tabIndex={isStop ? 0 : -1}
      style={position}
      {...state}
      onClick={(click: MouseEvent<HTMLButtonElement>) => {
        // Safari does not focus a button it clicks.
        click.currentTarget.focus();
        onClick?.(click);
      }}
      onFocus={(focus: FocusEvent<HTMLButtonElement>) => {
        onFocus?.(focus);
        calendar.onEventFocus(value);
      }}
      onBlur={(blur: FocusEvent<HTMLButtonElement>) => {
        onBlur?.(blur);
        calendar.onEventBlur(blur.currentTarget, blur.relatedTarget);
      }}
      onKeyDown={(press: KeyboardEvent<HTMLButtonElement>) => {
        onKeyDown?.(press);
        if (!press.defaultPrevented) calendar.onEventKeyDown(press, segment);
      }}
      onPointerDown={(press: PointerEvent<HTMLButtonElement>) => {
        onPointerDown?.(press);
        if (!press.defaultPrevented) startMove(press);
      }}
    >
      {children ?? event.title}
    </Part>
  );
}

export type EventCalendarResizeHandleProps = ComponentProps<"span"> &
  AsProp & {
    /** Which end of the event it moves. Defaults to `end`. */
    edge?: "start" | "end" | undefined;
  };

/**
 * A strip along one end of an event to drag. It is for the pointer only: Shift+Alt with an
 * arrow key does the same from the event. It renders only on the day that has that end.
 */
export function EventCalendarResizeHandle({
  as,
  edge = "end",
  style,
  onPointerDown,
  ...props
}: EventCalendarResizeHandleProps) {
  const calendar = useEventCalendarContext("EventCalendarResizeHandle");
  const segment = useEventSegmentContext("EventCalendarResizeHandle");
  const elsewhere = edge === "start" ? segment.continuesBefore : segment.continuesAfter;
  if (calendar.readOnly || segment.event.readOnly || elsewhere || !isResizable(segment)) {
    return null;
  }

  const Part = partElement(as, "span");
  return (
    <Part
      data-comp0="event-calendar-resize-handle"
      {...props}
      aria-hidden="true"
      data-edge={edge}
      style={{ touchAction: "none", ...style }}
      onPointerDown={(press: PointerEvent<HTMLSpanElement>) => {
        onPointerDown?.(press);
        if (press.defaultPrevented) return;
        // The event under the handle would start to move.
        press.stopPropagation();
        calendar.startDrag(press, segment, edge);
      }}
    />
  );
}
