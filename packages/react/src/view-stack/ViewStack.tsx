import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useControllableState } from "@comp0/core";
import { mayMoveFocus, useBusy } from "../internal/busy.js";
import { useWarnOnce } from "../internal/dev.js";
import { focusBehindDialog, isFocusLost, useHeldFocus } from "../internal/focus-handoff.js";
import { type RootProps, rootElement } from "../internal/polymorphic.js";
import {
  createTitles,
  focusView,
  nextMove,
  viewId,
  ViewStackContext,
  type ViewStackMove,
} from "./view-stack-shared.js";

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
  // The view a trigger or back button asked for. The owner may apply it later, or never.
  const asked = useRef<string | undefined>(undefined);
  // A view that should take focus but has not mounted, and what had focus meanwhile.
  const awaited = useRef<{ value: string; active: Element | null } | null>(null);

  const enter = (next: string) => {
    const view = document.getElementById(viewId(baseId, next));
    if (!view) return false;
    let returnedFrom: string | undefined;
    if (move.direction === "back" && move.previous) {
      returnedFrom = move.previous[move.previous.indexOf(next) + 1];
    }
    focusBehindDialog(view, () => focusView(view, returnedFrom));
    return true;
  };

  // Runs after the views' own effects, when every element of the new view is in place.
  useLayoutEffect(() => {
    if (focused.current === current) return;
    focused.current = current;
    const requested = asked.current !== undefined && asked.current === current;
    asked.current = undefined;
    awaited.current = null;
    const element = heldRef.current;
    // Focus went with the view that left, whoever changed the path (the browser's back button, a
    // form that moved on). Focus the user has put anywhere else stays there.
    const lost = element !== null && (document.activeElement === element || isFocusLost(document));
    if (current === undefined || !(requested || (lost && mayMoveFocus(busy)))) return;
    heldRef.current = null;
    if (!enter(current)) awaited.current = { value: current, active: document.activeElement };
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
          asked.current = next.at(-1);
          setPath(next);
        },
        viewMounted(mounted) {
          const waiting = awaited.current;
          if (!waiting || waiting.value !== mounted) return;
          awaited.current = null;
          const { activeElement } = document;
          if (activeElement === waiting.active || isFocusLost(document)) enter(mounted);
        },
      }}
    >
      <Root data-comp0="view-stack" {...props}>
        {children}
      </Root>
    </ViewStackContext>
  );
}
