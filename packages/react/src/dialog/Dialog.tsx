import { useId, useRef, type ReactNode } from "react";
import { dataAttr, useControllableState } from "@comp0/core";
import { DialogContext } from "../internal/overlay/context.js";
import { type RootProps, rootElement } from "../internal/polymorphic.js";

export type DialogProps = RootProps<{
  /** Base for the generated trigger and content ids; also the wrapper id when `as` is set. */
  id?: string | undefined;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  /** Receives the next open state; native cancel, close, and toggle events stay on content parts. */
  onOpenChange?: ((open: boolean) => void) | undefined;
  children?: ReactNode | undefined;
}>;

export function Dialog({
  as,
  children,
  defaultOpen = false,
  id,
  onOpenChange,
  open: openProp,
  ...props
}: DialogProps) {
  const generatedId = useId();
  const baseId = id ?? generatedId;
  const triggerRef = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const context = {
    open,
    setOpen(next: boolean) {
      if (openProp === undefined) setOpen(next);
      // A controlled owner can reject a request. Compare subsequent requests
      // with the committed prop so the same command can be tried again.
      else if (next !== openProp) onOpenChange?.(next);
    },
    triggerId: `${baseId}-trigger`,
    contentId: `${baseId}-content`,
    focusTrigger() {
      triggerRef.current?.focus();
    },
    setTriggerElement(element: HTMLElement | null) {
      triggerRef.current = element;
    },
  };

  const Root = rootElement(as);
  return (
    <DialogContext value={context}>
      <Root data-comp0="dialog" {...props} id={id} data-open={dataAttr(open)}>
        {children}
      </Root>
    </DialogContext>
  );
}
