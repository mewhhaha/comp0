import { type ComponentProps } from "react";
import { type AsProp, partElement } from "../internal/polymorphic.js";

export type InputAdornmentProps = ComponentProps<"span"> & AsProp;

export function InputAdornment({ as, ...props }: InputAdornmentProps) {
  const Part = partElement(as, "span");
  return <Part {...props} data-comp0="input-adornment" />;
}
