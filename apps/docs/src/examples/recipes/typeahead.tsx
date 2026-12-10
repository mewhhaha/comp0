import { findTypeaheadMatch, useCollection, useTypeaheadSearch } from "@comp0/core";

const shortcuts = [
  { key: "button", textValue: "Button" },
  { key: "checkbox", textValue: "Checkbox" },
  { key: "dialog", textValue: "Dialog" },
];

export function Recipe() {
  const collection = useCollection();
  const search = useTypeaheadSearch();

  return (
    <nav aria-label="Component shortcuts" className="flex flex-wrap gap-3">
      {shortcuts.map(({ key, textValue }) => (
        <a
          key={key}
          ref={(element) => {
            collection.register({ key, textValue, element });
            return () => {
              collection.unregister(key, element);
            };
          }}
          href={`/components/${key}`}
          onKeyDown={(event) => {
            // Only unmodified printable keys outside an IME composition search.
            if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey) {
              return;
            }
            if (event.key.length !== 1 || event.key === " ") return;
            const match = findTypeaheadMatch(collection.items(), search(event.key), key);
            if (!match) return;
            event.preventDefault();
            collection.get(match)?.element?.focus();
          }}
          className="rounded px-2 py-1 text-sm underline outline-teal-600 focus-visible:outline-2 dark:outline-teal-400"
        >
          {textValue}
        </a>
      ))}
    </nav>
  );
}
