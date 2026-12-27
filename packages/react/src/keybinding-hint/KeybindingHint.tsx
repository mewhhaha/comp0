import { type ComponentProps, type ReactNode } from "react";
import { useModifierKey } from "../internal/platform.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { keyLabels, visibleKey } from "./key-labels.js";

export type KeybindingHintProps = Omit<ComponentProps<"span">, "children"> &
  AsProp & {
    /** Chords joined by + and sequential chords separated by spaces. */
    keys: string;
  };

/* oxlint-disable jsx-a11y/prefer-tag-over-role -- The keys are elements, not an image file; a span without a role may not be named. */

/** A visible, semantic hint for keyboard behavior implemented elsewhere. */
export function KeybindingHint({ as, keys, ...props }: KeybindingHintProps) {
  const resolvedModifierKey = useModifierKey();
  const chords = keys.trim().split(/\s+/).filter(Boolean);
  const spokenLabel = chords
    .map((chord) =>
      chord
        .split("+")
        .filter(Boolean)
        .map((key) => keyLabels[key === "Mod" ? resolvedModifierKey : key] ?? key)
        .join(" plus "),
    )
    .join(", then ");
  const content: ReactNode[] = [];
  chords.forEach((chord, chordIndex) => {
    if (chordIndex > 0) {
      content.push(
        <span key={`then-${chordIndex}`} aria-hidden="true" data-comp0="keybinding-separator">
          then
        </span>,
      );
    }
    chord
      .split("+")
      .filter(Boolean)
      .forEach((key, keyIndex) => {
        if (keyIndex > 0) {
          content.push(
            <span key={`plus-${chordIndex}-${keyIndex}`} aria-hidden="true">
              +
            </span>,
          );
        }
        content.push(
          <kbd
            key={`${chordIndex}-${keyIndex}-${key}`}
            aria-hidden="true"
            data-comp0="keybinding-key"
          >
            {visibleKey(key, resolvedModifierKey)}
          </kbd>,
        );
      });
  });

  const Part = partElement(as, "span");
  return (
    <Part
      data-comp0="keybinding-hint"
      role="img"
      {...props}
      aria-label={props["aria-label"] ?? spokenLabel}
    >
      {content}
    </Part>
  );
}
