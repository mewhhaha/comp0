import { type KeyboardEvent } from "react";

/** Some browsers report the key that confirms an IME candidate with keyCode 229. */
export function isComposingKey(event: KeyboardEvent) {
  return event.nativeEvent.isComposing || event.keyCode === 229;
}
