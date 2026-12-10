import { useState } from "react";
import { mergeProps, useFocusRing, usePress } from "@comp0/core";

export function Recipe() {
  const [saved, setSaved] = useState(false);
  const { pressProps, isPressed } = usePress<HTMLButtonElement>();
  const { focusProps, isFocusVisible } = useFocusRing<HTMLButtonElement>();

  return (
    <button
      {...mergeProps(pressProps, focusProps)}
      type="button"
      aria-pressed={saved}
      onClick={() => setSaved((value) => !value)}
      className="rounded border border-zinc-400 px-3 py-2 text-sm outline-teal-600 data-active:translate-y-px data-keyboard-focus:outline-2 dark:border-white/30 dark:outline-teal-400"
      data-active={isPressed || undefined}
      data-keyboard-focus={isFocusVisible || undefined}
    >
      Save for later
    </button>
  );
}
