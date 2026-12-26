import {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
} from "react";
import { useComposedRefs, useControllableState } from "@comp0/core";
import { isComposingKey } from "../internal/ime.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { writingDirection } from "../internal/writing-direction.js";
import {
  nextWaiting,
  takeStep,
  undoable,
  undoStep,
  type ReviewQueueDecisions,
  type ReviewQueueStep,
  type ReviewQueueVerdict,
} from "./review-queue-model.js";
import { ReviewQueueContext, verdictParts } from "./review-queue-shared.js";

function isShown(element: HTMLElement | undefined) {
  if (!element?.isConnected) return false;
  // Environments without layout only know the hidden attribute.
  if (!element.checkVisibility) return element.closest("[hidden]") === null;
  return element.checkVisibility();
}

function tryFocus(element: HTMLElement | null | undefined) {
  element?.focus();
  return Boolean(element) && element?.ownerDocument.activeElement === element;
}

export type ReviewQueueProps<T extends string = string> = Omit<
  ComponentProps<"div">,
  "defaultValue" | "onChange"
> &
  AsProp & {
    /** Every item in the order to review them, for example the riskiest first. */
    values: readonly T[];
    /** The item being looked at; "" is the first one still waiting. */
    value?: T | "" | undefined;
    defaultValue?: NoInfer<T> | "" | undefined;
    onChange?: ((value: T | "") => void) | undefined;
    /** The verdict on each decided item. */
    decisions?: ReviewQueueDecisions<T> | undefined;
    defaultDecisions?: ReviewQueueDecisions<NoInfer<T>> | undefined;
    onDecisionsChange?: ((decisions: ReviewQueueDecisions<T>) => void) | undefined;
  };

/**
 * Things to approve or reject, one after another or a group at a time. After each decision
 * focus moves to the next waiting item, and any decision can be undone. Name it with
 * `aria-label` or `aria-labelledby`.
 */
export function ReviewQueue<T extends string = string>({
  as,
  values,
  value,
  defaultValue = "",
  onChange,
  decisions: decisionsProp,
  defaultDecisions = {},
  onDecisionsChange,
  onKeyDown,
  ref,
  ...props
}: ReviewQueueProps<T>) {
  const root = useRef<HTMLDivElement>(null);
  const items = useRef(new Map<string, HTMLElement>());
  const groups = useRef(new Map<HTMLElement, readonly string[]>());
  const [stored, change] = useControllableState<string>({
    value,
    defaultValue,
    onChange: onChange as ((value: string) => void) | undefined,
  });
  const [decisions, setDecisions] = useControllableState<ReviewQueueDecisions>({
    value: decisionsProp,
    defaultValue: defaultDecisions,
    onChange: onDecisionsChange as ((decisions: ReviewQueueDecisions) => void) | undefined,
  });
  const [history, setHistory] = useState<readonly ReviewQueueStep[]>([]);
  const [move, setMove] = useState<{ value: string; control: string | undefined } | null>(null);

  const order: readonly string[] = values;
  const current = order.includes(stored) ? stored : nextWaiting(order, decisions, -1);
  const steps = undoable(decisions, history);
  const composedRef = useComposedRefs<HTMLDivElement>(ref, root);

  const applyMove = useEffectEvent((target: { value: string; control: string | undefined }) => {
    const item = items.current.get(target.value);
    if (target.control) {
      const part = item?.querySelector<HTMLElement>(`[data-comp0="${target.control}"]`);
      if (tryFocus(part)) return;
    }
    if (tryFocus(item)) return;
    // A folded group stands in for its items. Its buttons never take focus by themselves: a
    // person pressing Enter through single items must not approve a whole group by surprise.
    for (const [element, members] of groups.current) {
      if (members.includes(target.value) && tryFocus(element)) return;
    }
    root.current?.focus();
  });

  // The next item may only be shown, or mounted, by the render that follows a decision.
  useLayoutEffect(() => {
    if (move) applyMove(move);
  }, [move]);

  function goTo(next: string, control?: string) {
    if (next !== stored) change(next);
    setMove({ value: next, control });
  }

  function decide(targets: readonly string[], verdict: ReviewQueueVerdict, control?: string) {
    if (targets.length === 0) return;
    const { decisions: next, step } = takeStep(decisions, targets, verdict);
    setHistory([...steps, step]);
    setDecisions(next);
    const last = Math.max(...targets.map((target) => order.indexOf(target)));
    goTo(nextWaiting(order, next, last), control);
  }

  function undo() {
    const step = steps.at(-1);
    if (!step) return;
    const { decisions: next, values: restored } = undoStep(decisions, step);
    setHistory(steps.slice(0, -1));
    setDecisions(next);
    goTo(restored[0] ?? "");
  }

  /** The place in the queue an arrow key moves away from. */
  function origin(target: HTMLElement, item: string | undefined, forward: boolean) {
    if (item !== undefined) return order.indexOf(item);
    for (const [element, members] of groups.current) {
      if (!element.contains(target)) continue;
      const places = members.map((member) => order.indexOf(member));
      const first = Math.min(...places);
      if (!forward) return first;
      return isShown(items.current.get(order[first]!)) ? first - 1 : Math.max(...places);
    }
    return order.indexOf(current) - (forward ? 1 : 0);
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.defaultPrevented || isComposingKey(event) || !(event.target instanceof HTMLElement)) {
      return;
    }
    const target = event.target;
    const part = target.dataset.comp0 ?? "";
    const onVerdict = verdictParts.has(part);
    let item: string | undefined;
    for (const [key, element] of items.current) if (element.contains(target)) item = key;
    const onContainer =
      target === event.currentTarget ||
      groups.current.has(target as HTMLDivElement) ||
      (item !== undefined && items.current.get(item) === target);
    if (!onVerdict && !onContainer && part !== "review-queue-undo") return;

    // Focus moves on after a decision, so a held key would decide everything unseen.
    if (event.repeat && onVerdict && event.key === "Enter") {
      event.preventDefault();
      return;
    }
    const command = event.ctrlKey || event.metaKey;
    if (command && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "z") {
      event.preventDefault();
      if (!event.repeat) undo();
      return;
    }
    if (command || event.shiftKey || event.altKey) return;

    const control = onVerdict && item !== undefined ? part : undefined;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const forward = event.key === "ArrowDown";
      const from = origin(target, item, forward);
      const ahead = forward ? order.slice(from + 1) : order.slice(0, Math.max(0, from)).reverse();
      // Decided items the app hides are passed over.
      const next = ahead.find((key) => !decisions[key] || isShown(items.current.get(key)));
      if (next !== undefined) goTo(next, control);
      return;
    }
    if ((event.key === "ArrowRight" || event.key === "ArrowLeft") && item !== undefined) {
      event.preventDefault();
      if (event.repeat) return;
      const forward = (event.key === "ArrowRight") === (writingDirection(target) === "ltr");
      decide([item], forward ? "approved" : "rejected", control);
    }
  }

  const Part = partElement(as, "div");
  return (
    <ReviewQueueContext
      value={{
        current,
        decisions,
        select(next) {
          if (next !== current) change(next);
        },
        decide,
        undo,
        canUndo: steps.length > 0,
        registerItem(key, element) {
          items.current.set(key, element);
          return () => {
            if (items.current.get(key) === element) items.current.delete(key);
          };
        },
        registerGroup(element, members) {
          groups.current.set(element, members);
          return () => {
            groups.current.delete(element);
          };
        },
      }}
    >
      <Part
        data-comp0="review-queue"
        tabIndex={-1}
        {...props}
        ref={composedRef}
        role={props.role ?? "group"}
        onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
          onKeyDown?.(event);
          handleKey(event);
        }}
      />
    </ReviewQueueContext>
  );
}
