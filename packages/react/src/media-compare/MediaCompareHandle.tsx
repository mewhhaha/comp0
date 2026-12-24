import { type ComponentProps } from "react";
import { dataAttr } from "@comp0/core";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { clampPosition, describePosition, hasPosition } from "./media-compare-model.js";
import { useMediaCompareContext } from "./media-compare-shared.js";

export type MediaCompareHandleProps = ComponentProps<"div"> &
  AsProp & {
    /** How far an arrow key moves the handle, in percent. Page Up and Page Down move ten steps. */
    step?: number | undefined;
  };

/**
 * The slider that moves the position, by dragging or with the keyboard. It renders nothing in the
 * modes that have no position. Left stays left in right-to-left pages, because it points at a
 * place in the picture.
 */
export function MediaCompareHandle({ as, step = 1, onKeyDown, ...props }: MediaCompareHandleProps) {
  const { mode, position, dragging, setPosition } = useMediaCompareContext("MediaCompareHandle");
  if (!hasPosition(mode)) return null;

  const keys: Record<string, number | undefined> = {
    ArrowRight: position + step,
    ArrowUp: position + step,
    ArrowLeft: position - step,
    ArrowDown: position - step,
    PageUp: position + step * 10,
    PageDown: position - step * 10,
    Home: 0,
    End: 100,
  };

  const Part = partElement(as, "div");
  return (
    <Part
      data-comp0="media-compare-handle"
      aria-valuetext={describePosition(mode, position)}
      {...props}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- A native range insets its thumb at both ends, so it cannot stay on the seam.
      role="slider"
      tabIndex={props.tabIndex ?? 0}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position)}
      data-dragging={dataAttr(dragging)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        const next = keys[event.key];
        if (event.defaultPrevented || next === undefined) return;
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        event.preventDefault();
        setPosition(clampPosition(next));
      }}
    />
  );
}
