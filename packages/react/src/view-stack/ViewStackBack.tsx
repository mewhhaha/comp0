import { useSyncExternalStore, type ElementType } from "react";
import { type ButtonPartProps } from "../internal/button-part.js";
import { disabledProps } from "../internal/disabled.js";
import { partElement } from "../internal/polymorphic.js";
import {
  pathTo,
  useOptionalViewStackViewContext,
  useViewStackContext,
} from "./view-stack-shared.js";

const backLabel = (title: string | undefined) => (title ? `Back to ${title}` : "Back");

export type ViewStackBackProps<TElement extends ElementType = "button"> =
  ButtonPartProps<TElement> & {
    /**
     * The button's accessible name, and its text when it has no children. `title` is the title of
     * the view it leads to, undefined until that view has rendered one. Defaults to the English
     * "Back to {title}".
     */
    getLabel?: ((title: string | undefined) => string) | undefined;
  };

/**
 * Returns to the view underneath, and is named after it. It renders nothing in the first view.
 * Outside the views, such as in a header they share, it goes back from the current one.
 */
export function ViewStackBack<TElement extends ElementType = "button">({
  as,
  children,
  disabled,
  getLabel = backLabel,
  onClick,
  onKeyDown,
  ...props
}: ViewStackBackProps<TElement>) {
  const { move, titles, go } = useViewStackContext("ViewStackBack");
  const owner = useOptionalViewStackViewContext();
  const trail = owner === null ? move.path : pathTo(move, owner);
  const target = trail.at(-2);
  // Read from the page, so a title that arrives or changes on its own is current on every move.
  const title = useSyncExternalStore(
    titles.subscribe,
    () => (target === undefined ? undefined : titles.read(target)),
    () => undefined,
  );
  const isNativeButton = as === undefined || as === "button";
  const disabledAttributes = disabledProps<HTMLButtonElement>(disabled, {
    native: isNativeButton,
    onClick(event) {
      onClick?.(event);
      if (!event.defaultPrevented) go(trail.slice(0, -1));
    },
    onKeyDown,
  });
  if (target === undefined) return null;

  const label = getLabel(title);
  let ariaLabel = props["aria-label"];
  if (ariaLabel === undefined && children !== undefined && props["aria-labelledby"] === undefined) {
    ariaLabel = label;
  }
  const Part = partElement(as, "button");
  return (
    <Part
      data-comp0="view-stack-back"
      {...props}
      type={isNativeButton ? (props.type ?? "button") : props.type}
      aria-label={ariaLabel}
      {...disabledAttributes}
    >
      {children ?? label}
    </Part>
  );
}
