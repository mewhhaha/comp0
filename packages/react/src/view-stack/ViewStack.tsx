import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useControllableState, useEventCallback } from "@comp0/core";
import { mayMoveFocus, useBusy } from "../internal/busy.js";
import { useWarnOnce } from "../internal/dev.js";
import {
  focusBehindDialog,
  isFocusLeftBy,
  isFocusLost,
  useHeldFocus,
} from "../internal/focus-handoff.js";
import { sameOrder } from "../internal/same-order.js";
import { type RootProps, rootElement } from "../internal/polymorphic.js";
import {
  createTitles,
  focusView,
  nextMove,
  viewId,
  ViewStackContext,
  ViewStackViewContext,
  type ViewStackMove,
} from "./view-stack-shared.js";

type FocusRequest = { value: string; active: Element | null };

export type ViewStackProps<T extends string = string> = RootProps<{
  /** The open views' values, from the first view to the current one. */
  value?: readonly T[] | undefined;
  defaultValue?: readonly NoInfer<T>[] | undefined;
  /** Receives the next path rather than a DOM ChangeEvent. */
  onChange?: ((value: T[]) => void) | undefined;
  children?: ReactNode | undefined;
}>;

/**
 * Views that open on top of each other, one on screen at a time, such as settings that go deeper
 * and back in a sidebar. Focus follows the user into a view and returns to where they came from.
 */
export function ViewStack<T extends string = string>({
  as,
  children,
  value,
  defaultValue,
  onChange,
  ...props
}: ViewStackProps<T>) {
  const baseId = useId();
  const busy = useBusy();
  const warn = useWarnOnce();
  const [path, setPath] = useControllableState<readonly string[]>({
    value,
    defaultValue: defaultValue ?? [],
    onChange: onChange as ((value: readonly string[]) => void) | undefined,
  });
  const [titles] = useState(createTitles);
  const [shown, setShown] = useState<ViewStackMove>({
    path,
    previous: null,
    direction: undefined,
  });
  const move = nextMove(shown, path);
  if (move !== shown) setShown(move);

  const current = path.at(-1);
  if (current === undefined) {
    warn("ViewStack:empty", "ViewStack needs at least one value in its path: the first view.");
  }
  if (new Set(path).size !== path.length) {
    warn(
      "ViewStack:duplicate",
      "ViewStack's path holds the same value twice; each view opens once.",
    );
  }

  const { heldRef, onFocus, onBlur } = useHeldFocus();
  const focused = useRef(current);
  // The view a trigger or back button asked for, and what had focus then. The owner may apply it
  // later, or never.
  const asked = useRef<FocusRequest | null>(null);
  // A view that should take focus but has not mounted, and what had focus meanwhile.
  const awaited = useRef<FocusRequest | null>(null);

  // Always the view on screen, which may have changed again by the time focus can move.
  const enterCurrent = useEventCallback(() => {
    if (current === undefined) return;
    const view = document.getElementById(viewId(baseId, current));
    if (!view) return;
    let returnedFrom: string | undefined;
    if (move.direction === "back" && move.previous) {
      returnedFrom = move.previous[move.previous.indexOf(current) + 1];
    }
    focusView(view, returnedFrom);
  });
  const answers = (request: FocusRequest | null) =>
    request !== null &&
    request.value === current &&
    (document.activeElement === request.active || isFocusLost(document));

  // Runs after the views' own effects, when every element of the new view is in place.
  useLayoutEffect(() => {
    if (focused.current === current) return;
    focused.current = current;
    const requested = answers(asked.current);
    asked.current = null;
    awaited.current = null;
    // Focus went with the view that left, whoever changed the path (the browser's back button, a
    // form that moved on). Focus the user has put anywhere else stays there.
    const lost = heldRef.current !== null && isFocusLeftBy(heldRef.current);
    if (current === undefined || !(requested || (lost && mayMoveFocus(busy)))) return;
    heldRef.current = null;
    if (document.getElementById(viewId(baseId, current))) focusBehindDialog(enterCurrent);
    else awaited.current = { value: current, active: document.activeElement };
  });

  const Root = rootElement(as);
  return (
    <ViewStackContext
      value={{
        baseId,
        move,
        titles,
        onFocus,
        onBlur,
        go(next) {
          const value = next.at(-1);
          if (value === undefined || sameOrder(path, next)) return;
          asked.current = { value, active: document.activeElement };
          setPath(next);
        },
        viewMounted(mounted) {
          if (awaited.current?.value !== mounted) return;
          const waiting = answers(awaited.current);
          awaited.current = null;
          if (waiting) enterCurrent();
        },
      }}
    >
      <Root data-comp0="view-stack" {...props}>
        {/* A stack inside another's view starts outside any view of its own. */}
        <ViewStackViewContext value={null}>{children}</ViewStackViewContext>
      </Root>
    </ViewStackContext>
  );
}
