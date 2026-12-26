import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
} from "react";
import { dataAttr, useComposedRefs } from "@comp0/core";
import { isInteractiveTarget } from "../internal/interactive-target.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { writingDirection } from "../internal/writing-direction.js";
import type { ReviewQueueVerdict } from "./review-queue-model.js";
import { ReviewQueueScopeContext, useReviewQueueContext } from "./review-queue-shared.js";

type Swipe = { pointerId: number; startX: number; startY: number; moving: boolean };

/** How far a finger moves before it is known to go sideways. */
const slop = 10;

/** A swipe counts past a third of the item, and never needs more than this. */
const farthest = 120;

function swipeVerdict(element: HTMLElement, offset: number): ReviewQueueVerdict | undefined {
  const { width } = element.getBoundingClientRect();
  if (Math.abs(offset) < Math.min(width / 3, farthest)) return undefined;
  return offset > 0 === (writingDirection(element) === "ltr") ? "approved" : "rejected";
}

export type ReviewQueueItemProps = ComponentProps<"div"> &
  AsProp & {
    /** Value of the item, one of the queue's `values`. */
    value: string;
    /**
     * Lets touch and pen decide by swiping sideways: approve toward the end of the line, reject
     * toward its start. A child that handles its own drags keeps them by calling
     * `preventDefault` on `pointerdown`.
     */
    swipe?: boolean | undefined;
  };

/**
 * One thing to decide on. Focusing anything inside makes it the current item. Name it with a
 * ReviewQueueTitle or an `aria-label`, and say its verdict in words once it has one.
 */
export function ReviewQueueItem({
  as,
  value,
  swipe = false,
  style,
  onFocus,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  ref,
  ...props
}: ReviewQueueItemProps) {
  const titleId = useId();
  const element = useRef<HTMLDivElement>(null);
  const gesture = useRef<Swipe | null>(null);
  const [offset, setOffset] = useState<number | null>(null);
  const [aim, setAim] = useState<ReviewQueueVerdict>();
  const { current, decisions, select, decide, registerItem } =
    useReviewQueueContext("ReviewQueueItem");
  const itemRef = useComposedRefs<HTMLDivElement>(ref, element);
  const titled = props["aria-label"] === undefined && props["aria-labelledby"] === undefined;

  useLayoutEffect(() => {
    if (element.current) return registerItem(value, element.current);
  }, [registerItem, value]);

  function finish() {
    gesture.current = null;
    setOffset(null);
    setAim(undefined);
  }

  const itemStyle: CSSProperties = { ...style };
  if (swipe) {
    // Sideways swipes belong to the item; vertical ones still scroll the page.
    itemStyle.touchAction = "pan-y pinch-zoom";
    Object.assign(itemStyle, { "--comp0-review-queue-swipe": `${offset ?? 0}px` });
  }

  const Part = partElement(as, "div");
  return (
    <ReviewQueueScopeContext value={{ kind: "item", values: [value], titleId, titled }}>
      <Part
        data-comp0="review-queue-item"
        tabIndex={-1}
        aria-labelledby={titled ? titleId : undefined}
        {...props}
        ref={itemRef}
        role={props.role ?? "group"}
        style={itemStyle}
        data-value={value}
        aria-current={current === value ? "true" : undefined}
        data-current={dataAttr(current === value)}
        data-verdict={decisions[value]}
        data-dragging={dataAttr(offset !== null)}
        data-swipe={aim}
        onFocus={(event: FocusEvent<HTMLDivElement>) => {
          onFocus?.(event);
          select(value);
        }}
        onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
          onPointerDown?.(event);
          if (!swipe || event.defaultPrevented || gesture.current || !event.isPrimary) return;
          // A mouse keeps selecting text, and has the buttons.
          if (event.pointerType === "mouse" || isInteractiveTarget(event.target)) return;
          gesture.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            moving: false,
          };
        }}
        onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
          onPointerMove?.(event);
          const active = gesture.current;
          if (!active || active.pointerId !== event.pointerId) return;
          const x = event.clientX - active.startX;
          if (!active.moving) {
            const y = Math.abs(event.clientY - active.startY);
            if (Math.max(Math.abs(x), y) < slop) return;
            if (y > Math.abs(x)) {
              finish();
              return;
            }
            active.moving = true;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          setOffset(x);
          setAim(swipeVerdict(event.currentTarget, x));
        }}
        onPointerUp={(event: PointerEvent<HTMLDivElement>) => {
          onPointerUp?.(event);
          const active = gesture.current;
          if (!active || active.pointerId !== event.pointerId) return;
          finish();
          if (!active.moving) return;
          const verdict = swipeVerdict(event.currentTarget, event.clientX - active.startX);
          if (verdict) decide([value], verdict);
        }}
        onPointerCancel={(event: PointerEvent<HTMLDivElement>) => {
          onPointerCancel?.(event);
          if (gesture.current?.pointerId === event.pointerId) finish();
        }}
      />
    </ReviewQueueScopeContext>
  );
}
