import { useLayoutEffect, useRef } from "react";
import { Button, type ButtonProps } from "../button/Button.js";
import { mayMoveFocus, useBusy } from "../internal/busy.js";
import { useComposerContext } from "./composer-shared.js";

export type ComposerStopProps = Omit<ButtonProps, "command" | "commandfor" | "pending">;

/** Stops the response being generated. It renders nothing unless the Composer is `generating`. */
export function ComposerStop({ onClick, onFocus, onBlur, ...props }: ComposerStopProps) {
  const { generating, stop, restoreInputFocus } = useComposerContext("ComposerStop");
  const focused = useRef(false);
  const busy = useBusy();
  useLayoutEffect(() => {
    if (generating || !focused.current) return;
    focused.current = false;
    if (mayMoveFocus(busy)) restoreInputFocus();
  }, [generating, restoreInputFocus, busy]);
  if (!generating) return null;

  return (
    <Button
      data-comp0="composer-stop"
      type="button"
      {...props}
      onFocus={(event) => {
        onFocus?.(event);
        focused.current = true;
      }}
      onBlur={(event) => {
        onBlur?.(event);
        const next = event.relatedTarget;
        if (next && next !== event.currentTarget.ownerDocument.body) focused.current = false;
        const element = event.currentTarget;
        queueMicrotask(() => {
          if (element.isConnected && element.ownerDocument.activeElement !== element) {
            focused.current = false;
          }
        });
      }}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) stop();
      }}
    />
  );
}
