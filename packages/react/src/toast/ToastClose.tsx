import { type ComponentProps, type MouseEvent } from "react";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { useToastContext, useToastItemContext } from "./toast-shared.js";

export type ToastCloseProps = ComponentProps<"button"> & AsProp;

export function ToastClose({ as, onClick, ...props }: ToastCloseProps) {
  const context = useToastContext("ToastClose");
  const item = useToastItemContext("ToastClose");
  const isNativeButton = as === undefined || as === "button";

  const Part = partElement(as, "button");
  return (
    <Part
      data-comp0="toast-close"
      {...props}
      type={isNativeButton ? (props.type ?? "button") : undefined}
      aria-label={props["aria-label"] ?? "Dismiss notification"}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        context.dismiss(item.toast.id);
      }}
    />
  );
}
