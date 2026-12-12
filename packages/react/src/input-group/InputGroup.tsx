import { type ComponentProps, type MouseEvent } from "react";
import { dataAttr } from "@comp0/core";
import { useFieldContext } from "../field/field-shared.js";
import { isInteractiveTarget } from "../internal/interactive-target.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";

export type InputGroupProps = ComponentProps<"div"> & AsProp;

export function InputGroup({ as, onClick, ...props }: InputGroupProps) {
  const field = useFieldContext();
  const Part = partElement(as, "div");
  return (
    <Part
      {...props}
      data-comp0="input-group"
      data-disabled={dataAttr(field?.disabled)}
      data-invalid={dataAttr(field?.invalid)}
      data-required={dataAttr(field?.required)}
      onClick={(event: MouseEvent<HTMLDivElement>) => {
        onClick?.(event);
        const { target, currentTarget } = event;
        if (event.defaultPrevented || !(target instanceof Element) || isInteractiveTarget(target))
          return;
        // Only the group's own padding and passive adornments extend the input's hit area.
        if (target.closest('[data-comp0="input-group"]') !== currentTarget) return;
        if (target !== currentTarget && !target.closest('[data-comp0="input-adornment"]')) return;
        currentTarget.querySelector<HTMLElement>('input:not([type="hidden"]), textarea')?.focus();
      }}
    />
  );
}
