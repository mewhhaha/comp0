import { useSyncExternalStore } from "react";

const subscribeToPlatform = () => () => {};

/** The key that `Mod` stands for: Command on Apple platforms, Control elsewhere. */
export function modifierKey(): "Control" | "Meta" {
  if (typeof navigator === "undefined") return "Control";
  return /Macintosh|Mac OS X|iPhone|iPad|iPod/.test(navigator.userAgent) ? "Meta" : "Control";
}

/** `modifierKey` for rendering. Server HTML says Control, and hydration corrects it. */
export function useModifierKey() {
  return useSyncExternalStore(subscribeToPlatform, modifierKey, () => "Control" as const);
}
