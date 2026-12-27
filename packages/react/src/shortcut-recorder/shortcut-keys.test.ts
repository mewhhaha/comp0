import { afterEach, describe, expect, it, vi } from "vitest";
import {
  matchesShortcut,
  normalizeShortcut,
  readShortcut,
  type ShortcutEvent,
} from "./shortcut-keys.js";

const press = (key: string, init: Partial<ShortcutEvent> = {}): ShortcutEvent => ({
  key,
  code: "",
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  ...init,
});

const onMac = () => vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Macintosh");

describe("shortcut keys", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("writes Mod for the platform's main modifier and names the other one", () => {
    expect(readShortcut(press("k", { ctrlKey: true })).keys).toBe("Mod+K");
    expect(readShortcut(press("k", { metaKey: true })).keys).toBe("Meta+K");
    onMac();
    expect(readShortcut(press("k", { metaKey: true })).keys).toBe("Mod+K");
    expect(readShortcut(press("k", { ctrlKey: true })).keys).toBe("Control+K");
  });

  it("reads the printed key when a modifier types another character", () => {
    onMac();
    expect(readShortcut(press("˚", { code: "KeyK", altKey: true })).keys).toBe("Alt+K");
    expect(readShortcut(press("Dead", { code: "KeyE", altKey: true })).keys).toBe("Alt+E");
    const digit = press("!", { code: "Digit1", metaKey: true, shiftKey: true });
    expect(readShortcut(digit).keys).toBe("Mod+Shift+1");
  });

  it("follows the keyboard layout for plain letters", () => {
    // The key labelled A on a French keyboard sits where Q does on an English one.
    expect(readShortcut(press("a", { code: "KeyQ", ctrlKey: true })).keys).toBe("Mod+A");
  });

  it("names keys that would break the written form", () => {
    expect(readShortcut(press("+", { ctrlKey: true })).keys).toBe("Mod+Plus");
    expect(readShortcut(press(" ", { ctrlKey: true })).keys).toBe("Mod+Space");
  });

  it("is incomplete while only modifiers are held", () => {
    const held = readShortcut(press("Shift", { ctrlKey: true, shiftKey: true }));
    expect(held).toEqual({ keys: "Mod+Shift", key: undefined, complete: false });
  });

  it("matches however the shortcut was written", () => {
    expect(normalizeShortcut("Shift+Control+k")).toBe("Mod+Shift+K");
    const event = press("K", { ctrlKey: true, shiftKey: true });
    expect(matchesShortcut(event, "Shift+Mod+k")).toBe(true);
    expect(matchesShortcut(event, "Mod+K")).toBe(false);
    expect(matchesShortcut(event, "")).toBe(false);
  });
});
