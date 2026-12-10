import { useState } from "react";
import { useCollection, useCollectionNavigation } from "@comp0/core";

const alignments = [
  { key: "left", textValue: "Left" },
  { key: "center", textValue: "Center" },
  { key: "right", textValue: "Right" },
];

export function Recipe() {
  const collection = useCollection();
  const navigate = useCollectionNavigation();
  const [focused, setFocused] = useState("left");
  const [selected, setSelected] = useState("left");

  return (
    <div role="toolbar" aria-label="Text alignment" className="flex flex-wrap gap-2">
      {alignments.map(({ key, textValue }) => (
        <button
          key={key}
          ref={(element) => {
            collection.register({ key, textValue, element });
            return () => {
              collection.unregister(key, element);
            };
          }}
          type="button"
          tabIndex={focused === key ? 0 : -1}
          aria-pressed={selected === key}
          onFocus={() => setFocused(key)}
          onKeyDown={(event) => {
            if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            const next = navigate(event.key, collection.items(), key, {
              orientation: "horizontal",
              loop: true,
              typeahead: false,
            });
            if (!next) return;
            event.preventDefault();
            collection.get(next)?.element?.focus();
          }}
          onClick={() => setSelected(key)}
          className="rounded border border-zinc-400 px-3 py-2 text-sm outline-teal-600 focus-visible:outline-2 aria-pressed:bg-teal-100 dark:border-white/30 dark:outline-teal-400 dark:aria-pressed:bg-teal-950"
        >
          {textValue}
        </button>
      ))}
    </div>
  );
}
