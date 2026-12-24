import { type ComponentProps } from "react";
import { dataAttr } from "@comp0/core";
import { disabledProps } from "../internal/disabled.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { hasPosition } from "./media-compare-model.js";
import { useMediaCompareContext } from "./media-compare-shared.js";

export type MediaCompareSwitchProps = ComponentProps<"button"> & AsProp;

/**
 * Flips between the two versions and is pressed while the second one is shown. In the
 * side-by-side and difference modes it picks the version that is heard. It is disabled where the
 * handle decides instead.
 */
export function MediaCompareSwitch({
  as,
  type,
  disabled,
  onClick,
  onKeyDown,
  ...props
}: MediaCompareSwitchProps) {
  const { mode, shown, setShown } = useMediaCompareContext("MediaCompareSwitch");
  const native = as === undefined || as === "button";
  const Part = partElement(as, "button");
  return (
    <Part
      data-comp0="media-compare-switch"
      {...props}
      type={native ? (type ?? "button") : undefined}
      aria-pressed={shown === "after"}
      data-selected={dataAttr(shown === "after")}
      {...disabledProps<HTMLButtonElement>(disabled || hasPosition(mode), {
        native,
        onKeyDown,
        onClick(event) {
          onClick?.(event);
          if (!event.defaultPrevented) setShown(shown === "after" ? "before" : "after");
        },
      })}
    />
  );
}
