import { useEffect, useEffectEvent, type ComponentProps, type FocusEvent } from "react";
import { dataAttr } from "@comp0/core";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { useViewStackContext, viewId, ViewStackViewContext } from "./view-stack-shared.js";

export type ViewStackViewProps = Omit<ComponentProps<"div">, "id" | "hidden" | "inert"> &
  AsProp & {
    /** Identity that triggers and the root's path name this view by. */
    value: string;
  };

/**
 * One level of the stack. Only the last one in the path is shown. The others stay mounted, so
 * they keep their form input and scroll position, but no keyboard or screen reader reaches them.
 * `hidden` and `inert` both say so: a stylesheet may delay the first while the view slides out.
 */
export function ViewStackView({ as, value, onFocus, onBlur, ...props }: ViewStackViewProps) {
  const stack = useViewStackContext("ViewStackView");
  const { move, viewMounted } = stack;
  const current = move.path.at(-1) === value;
  // A view with a title takes focus there. One named by an attribute takes it itself.
  const named = props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined;

  const announceMount = useEffectEvent(() => viewMounted(value));
  useEffect(() => announceMount(), []);

  const Part = partElement(as, "div");
  return (
    <ViewStackViewContext value={value}>
      <Part
        data-comp0="view-stack-view"
        role={named ? "group" : undefined}
        tabIndex={named ? -1 : undefined}
        {...props}
        id={viewId(stack.baseId, value)}
        hidden={!current}
        inert={!current}
        data-current={dataAttr(current)}
        data-direction={move.direction}
        onFocus={(event: FocusEvent<HTMLDivElement>) => {
          onFocus?.(event);
          stack.onFocus(event);
        }}
        onBlur={(event: FocusEvent<HTMLDivElement>) => {
          onBlur?.(event);
          stack.onBlur(event);
        }}
      />
    </ViewStackViewContext>
  );
}
