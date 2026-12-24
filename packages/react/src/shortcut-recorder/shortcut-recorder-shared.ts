import type { RefObject } from "react";
import { createRequiredContext } from "../internal/context.js";

type ShortcutRecorderContextValue = {
  value: string;
  setValue: (value: string) => void;
  recording: boolean;
  setRecording: (recording: boolean) => void;
  /** The modifiers held so far while recording. */
  held: string;
  setHeld: (held: string) => void;
  /** What already uses the value, or "" when it is free. */
  conflict: string;
  allowSingleKeys: boolean;
  disabled: boolean;
  statusId: string;
  valueId: string;
  triggerRef: RefObject<HTMLButtonElement | null>;
};

export const [ShortcutRecorderContext, useShortcutRecorderContext] =
  createRequiredContext<ShortcutRecorderContextValue>("ShortcutRecorder");
