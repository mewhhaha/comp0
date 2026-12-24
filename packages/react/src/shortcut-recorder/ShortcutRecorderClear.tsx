import { Button, type ButtonProps } from "../button/Button.js";
import { useShortcutRecorderContext } from "./shortcut-recorder-shared.js";

export type ShortcutRecorderClearProps = Omit<ButtonProps, "command" | "commandfor" | "pending">;

/** Removes the shortcut and returns focus to the trigger. It renders only while there is one. */
export function ShortcutRecorderClear({ onClick, disabled, ...props }: ShortcutRecorderClearProps) {
  const recorder = useShortcutRecorderContext("ShortcutRecorderClear");
  if (recorder.value === "") return null;

  return (
    <Button
      {...props}
      data-comp0="shortcut-recorder-clear"
      disabled={Boolean(disabled) || recorder.disabled}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        recorder.setValue("");
        recorder.triggerRef.current?.focus();
      }}
    />
  );
}
