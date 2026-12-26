import { type ComponentPropsWithRef, type ElementType, type MouseEvent } from "react";
import { disabledProps } from "../internal/disabled.js";
import { partElement } from "../internal/polymorphic.js";
import {
  openFrom,
  pathTo,
  useOptionalViewStackViewContext,
  useViewStackContext,
  viewId,
} from "./view-stack-shared.js";

type ViewStackTriggerOwnProps = {
  /** The view to open. */
  value: string;
  disabled?: boolean | undefined;
};

/** Generic over `as` so router links keep their own props, such as `to`. */
export type ViewStackTriggerProps<TElement extends ElementType = "button"> =
  ViewStackTriggerOwnProps &
    Omit<ComponentPropsWithRef<TElement>, keyof ViewStackTriggerOwnProps | "as"> & {
      as?: TElement | undefined;
    };

/** Opens a view on top of the one it sits in. Focus returns here when the user comes back. */
export function ViewStackTrigger<TElement extends ElementType = "button">({
  as,
  value,
  disabled,
  onClick,
  onKeyDown,
  type,
  ...props
}: ViewStackTriggerProps<TElement>) {
  const { baseId, move, go } = useViewStackContext("ViewStackTrigger");
  const owner = useOptionalViewStackViewContext();
  const isNativeButton = as === undefined || as === "button";

  const disabledAttributes = disabledProps<HTMLButtonElement>(disabled, {
    native: isNativeButton,
    onClick(event: MouseEvent<HTMLButtonElement>) {
      onClick?.(event);
      if (event.defaultPrevented) return;
      // A modified click on a link opens it somewhere else and leaves this view where it is.
      const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
      if (modified && event.currentTarget.closest("a[href]")) return;
      go(openFrom(owner === null ? move.path : pathTo(move, owner), value));
    },
    onKeyDown,
  });

  const Part = partElement(as, "button");
  return (
    <Part
      data-comp0="view-stack-trigger"
      {...props}
      type={isNativeButton ? (type ?? "button") : type}
      data-comp0-owner={owner === null ? undefined : viewId(baseId, owner)}
      data-value={value}
      {...disabledAttributes}
    />
  );
}
