import { type ComponentProps } from "react";
import { disabledProps } from "../internal/disabled.js";
import { useWarnOnce } from "../internal/dev.js";
import { staticItemText } from "../internal/item-label.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import {
  useOptionalGridListItemContext,
  useOptionalGridListReorderGroupContext,
} from "./grid-list-shared.js";

export type GridListMoveButtonProps = ComponentProps<"button"> &
  AsProp & {
    /** GridListReorderGroup column to append this row to. */
    to: string;
  };

export function GridListMoveButton({
  as,
  to,
  disabled,
  onClick,
  onKeyDown,
  ...props
}: GridListMoveButtonProps) {
  const warn = useWarnOnce();
  const group = useOptionalGridListReorderGroupContext();
  const row = useOptionalGridListItemContext();
  if (!group || !row?.listName) return null;
  if (!group.hasList(to)) {
    warn(
      `GridListMoveButton:missing-destination:${to}`,
      `GridListMoveButton destination "${to}" is missing from GridListReorderGroup.value. It was not rendered.`,
    );
    return null;
  }
  const listName = row.listName;
  const nativeButton = as === undefined || as === "button";
  // A controlled move waiting on its owner blocks every move button only until the order is
  // accepted. Native `disabled` would make the browser drop focus to the body, so a waiting button
  // is blocked with `aria-disabled` instead and keeps focus where the person left it.
  const waiting = group.movePending && !disabled && row.reorderable;
  const unavailable =
    !waiting &&
    (Boolean(disabled) || !row.reorderable || !group.canMoveTo(listName, row.value, to));
  const disabledAttributes = disabledProps<HTMLButtonElement>(waiting || unavailable, {
    native: nativeButton && !waiting,
    onKeyDown,
    onClick(event) {
      onClick?.(event);
      if (event.defaultPrevented) return;
      group.moveTo(listName, row.value, to);
    },
  });

  const Part = partElement(as, "button");
  let label = props["aria-label"];
  if (label === undefined && props["aria-labelledby"] === undefined) {
    const text = staticItemText(props.children).replace(/\s+/g, " ").trim();
    label = text ? `${text}: ${row.label}` : `Move ${row.label} to ${group.getListLabel(to)}`;
  }
  return (
    <Part
      type={nativeButton ? "button" : undefined}
      data-comp0="grid-list-move-button"
      {...props}
      aria-label={label}
      {...disabledAttributes}
    />
  );
}
