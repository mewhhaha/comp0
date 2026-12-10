"use client";

import { useState } from "react";
import {
  findTypeaheadMatch,
  mergeProps,
  useCollectionNavigation,
  useFocusRing,
  usePress,
  useTypeaheadSearch,
} from "@comp0/core";

export function PressAndFocusRecipe() {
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

const alignmentButtons = [
  { key: "left", textValue: "Left" },
  { key: "center", textValue: "Center" },
  { key: "right", textValue: "Right" },
];

export function CollectionNavigationRecipe() {
  const [focused, setFocused] = useState("left");
  const [selected, setSelected] = useState("left");
  const navigate = useCollectionNavigation();

  return (
    <div
      role="toolbar"
      aria-label="Text alignment"
      tabIndex={-1}
      className="flex flex-wrap gap-2"
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const key = navigate(event.key, alignmentButtons, focused, {
          orientation: "horizontal",
          loop: true,
          typeahead: false,
        });
        if (!key) return;
        event.preventDefault();
        event.currentTarget.querySelector<HTMLElement>(`[data-alignment="${key}"]`)?.focus();
      }}
    >
      {alignmentButtons.map(({ key, textValue }) => (
        <button
          key={key}
          type="button"
          tabIndex={focused === key ? 0 : -1}
          aria-pressed={selected === key}
          data-alignment={key}
          onFocus={() => setFocused(key)}
          onClick={() => setSelected(key)}
          className="rounded border border-zinc-400 px-3 py-2 text-sm outline-teal-600 focus-visible:outline-2 aria-pressed:bg-teal-100 dark:border-white/30 dark:outline-teal-400 dark:aria-pressed:bg-teal-950"
        >
          {textValue}
        </button>
      ))}
    </div>
  );
}

const shortcuts = [
  { key: "button", textValue: "Button" },
  { key: "checkbox", textValue: "Checkbox" },
  { key: "dialog", textValue: "Dialog" },
];

export function TypeaheadRecipe() {
  const search = useTypeaheadSearch();

  return (
    <nav aria-label="Component shortcuts" className="flex flex-wrap gap-3">
      {shortcuts.map(({ key, textValue }) => (
        <a
          key={key}
          href={`/components/${key}`}
          data-shortcut={key}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey)
              return;
            if (event.key.length !== 1 || event.key === " ") return;
            const match = findTypeaheadMatch(shortcuts, search(event.key), key);
            if (!match) return;
            event.preventDefault();
            event.currentTarget
              .closest("nav")
              ?.querySelector<HTMLAnchorElement>(`[data-shortcut="${match}"]`)
              ?.focus();
          }}
          className="rounded px-2 py-1 text-sm underline outline-teal-600 focus-visible:outline-2 dark:outline-teal-400"
        >
          {textValue}
        </a>
      ))}
    </nav>
  );
}
