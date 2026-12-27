export const keyLabels: Record<string, string> = {
  Alt: "Alt",
  ArrowDown: "Down Arrow",
  ArrowLeft: "Left Arrow",
  ArrowRight: "Right Arrow",
  ArrowUp: "Up Arrow",
  Control: "Control",
  Enter: "Enter",
  Escape: "Escape",
  Meta: "Command",
  Shift: "Shift",
  Space: "Space",
};

/** The text on a key of the hint, with `Mod` as the platform's own modifier. */
export function visibleKey(key: string, modifierKey: "Control" | "Meta") {
  if (key === "Mod") return modifierKey === "Meta" ? "⌘" : "Ctrl";
  return keyLabels[key] ?? key;
}
