import { type ComponentProps, type ReactNode } from "react";
import { dataAttr } from "@comp0/core";
import { useSeededLabel } from "../internal/collection-pass.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { useOptionalSelectContext } from "./select-shared.js";

export type SelectValueProps = ComponentProps<"span"> &
  AsProp & {
    value?: ReactNode;
    placeholder?: ReactNode;
  };

export function SelectValue({ as, value, placeholder, ...props }: SelectValueProps) {
  const select = useOptionalSelectContext();
  const seeded = useSeededLabel(select?.seed, select?.selectedKey);
  const resolvedValue = value ?? select?.selectedText ?? seeded;
  const isPlaceholder = resolvedValue === undefined || resolvedValue === "";

  const Part = partElement(as, "span");
  return (
    <Part data-comp0="select-value" {...props} data-placeholder={dataAttr(isPlaceholder)}>
      {isPlaceholder ? placeholder : resolvedValue}
    </Part>
  );
}
