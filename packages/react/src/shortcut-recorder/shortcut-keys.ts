import { modifierKey } from "../internal/platform.js";

/** Modifiers in the order a shortcut is written. */
const modifiers = ["Mod", "Control", "Meta", "Alt", "Shift"];
const modifierKeys = new Set(["Control", "Meta", "Alt", "Shift", "AltGraph", "CapsLock", "Fn"]);
/** Keys the browser reports while it cannot say which one was pressed. */
const unknownKeys = new Set(["Dead", "Process", "Unidentified"]);

/** The parts of a keyboard event a shortcut is made of. */
export type ShortcutEvent = Pick<
  KeyboardEvent,
  "key" | "code" | "altKey" | "ctrlKey" | "metaKey" | "shiftKey"
>;

function heldModifiers(event: ShortcutEvent) {
  const mod = modifierKey();
  const held: string[] = [];
  if (mod === "Meta" ? event.metaKey : event.ctrlKey) held.push("Mod");
  if (mod === "Meta" && event.ctrlKey) held.push("Control");
  if (mod === "Control" && event.metaKey) held.push("Meta");
  if (event.altKey) held.push("Alt");
  if (event.shiftKey) held.push("Shift");
  return held;
}

/** The letter or digit printed on the key, whatever character the modifiers turn it into. */
function printedKey(code: string) {
  return /^(?:Key([A-Z])|Digit(\d))$/.exec(code)?.slice(1).find(Boolean);
}

function pressedKey(event: ShortcutEvent) {
  const { key, code } = event;
  if (modifierKeys.has(key)) return undefined;
  if (key === " ") return "Space";
  // Joining with "+" would make the key itself unreadable.
  if (key === "+") return "Plus";
  // Option on a Mac types another character (Option+K is ˚), and Shift turns 1 into !.
  const shiftedDigit = event.shiftKey && /^Digit/.test(code);
  if (event.altKey || shiftedDigit || unknownKeys.has(key)) {
    const printed = printedKey(code);
    if (printed) return printed;
  }
  if (unknownKeys.has(key)) return undefined;
  return key.length === 1 ? key.toUpperCase() : key;
}

/** The keys held right now, written as KeybindingHint reads them. `complete` once a key joins the modifiers. */
export function readShortcut(event: ShortcutEvent) {
  const held = heldModifiers(event);
  const key = pressedKey(event);
  if (key) held.push(key);
  return { keys: held.join("+"), key, complete: key !== undefined };
}

/** Writes a shortcut the one way it is compared: modifiers in order, then the key. */
export function normalizeShortcut(keys: string) {
  const parts = keys.trim().split("+").filter(Boolean);
  const mod = modifierKey();
  const named = parts.map((part) => (part === mod ? "Mod" : part));
  const key = named.find((part) => !modifiers.includes(part));
  const held = modifiers.filter((modifier) => named.includes(modifier));
  if (key) held.push(key.length === 1 ? key.toUpperCase() : key);
  return held.join("+");
}

/**
 * Whether a keyboard event presses a shortcut such as `Mod+K`. Use it in the listener that
 * runs the command, so recording and pressing agree on every platform and keyboard layout.
 */
export function matchesShortcut(event: ShortcutEvent, keys: string) {
  if (keys === "") return false;
  const pressed = readShortcut(event);
  return pressed.complete && pressed.keys === normalizeShortcut(keys);
}

/** A key that types or edits text on its own, so it needs a modifier beside it to be a shortcut. */
export function needsModifier(event: ShortcutEvent) {
  if (event.ctrlKey || event.metaKey || event.altKey) return false;
  return !/^F\d{1,2}$/.test(event.key);
}
