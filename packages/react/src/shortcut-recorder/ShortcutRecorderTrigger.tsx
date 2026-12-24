import { useId, useRef, type ComponentProps } from "react";
import { composeRefs, dataAttr } from "@comp0/core";
import { Button, type ButtonProps } from "../button/Button.js";
import { describedBy, useFieldContext } from "../field/field-shared.js";
import { isComposingKey } from "../internal/ime.js";
import { useModifierKey } from "../internal/platform.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { useRenderedId } from "../internal/rendered-id.js";
import { visibleKey } from "../keybinding-hint/key-labels.js";
import { KeybindingHint } from "../keybinding-hint/KeybindingHint.js";
import { needsModifier, readShortcut } from "./shortcut-keys.js";
import { useShortcutRecorderContext } from "./shortcut-recorder-shared.js";

export type ShortcutRecorderTriggerProps = Omit<
  ButtonProps,
  "command" | "commandfor" | "pending" | "disabled"
>;

/**
 * Starts recording, then takes the next shortcut. Escape cancels, and Tab or a click
 * elsewhere cancels and moves on, so the keyboard is never trapped. Name it with a Label in
 * a field or with `aria-label`, and the shortcut follows in its name.
 */
export function ShortcutRecorderTrigger({
  id,
  onClick,
  onBlur,
  onKeyDown,
  onKeyUp,
  ref,
  ...props
}: ShortcutRecorderTriggerProps) {
  const recorder = useShortcutRecorderContext("ShortcutRecorderTrigger");
  const { recording, setRecording, triggerRef } = recorder;
  const field = useFieldContext();
  const generatedId = useId();
  const recordedSpace = useRef(false);
  const triggerId = id ?? field?.controlId ?? generatedId;
  const labelId = useRenderedId(triggerRef, field?.labelId, field);
  const statusId = useRenderedId(triggerRef, recorder.statusId, props.children);
  const description = describedBy(field, props["aria-describedby"] ?? statusId);
  const valueId = useRenderedId(triggerRef, recorder.valueId, props.children);
  // A label replaces the button's text in its name, so the shortcut is added back after it.
  const nameId = props["aria-label"] === undefined ? labelId : triggerId;
  const labelledBy = nameId && valueId ? `${nameId} ${valueId}` : undefined;

  return (
    <Button
      data-comp0="shortcut-recorder-trigger"
      aria-labelledby={labelledBy}
      {...props}
      id={triggerId}
      ref={composeRefs(ref, triggerRef)}
      aria-describedby={description || undefined}
      aria-pressed={recording}
      disabled={recorder.disabled}
      data-recording={dataAttr(recording)}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        // Safari does not focus a button it clicks, and the keys go to what has focus.
        event.currentTarget.focus();
        setRecording(!recording);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        if (recording) setRecording(false);
      }}
      onKeyDown={(event) => {
        if (!recording) {
          onKeyDown?.(event);
          return;
        }
        // The keys being recorded must not also run what they are bound to now.
        event.stopPropagation();
        const plain = !event.ctrlKey && !event.metaKey && !event.altKey;
        if (event.key === "Tab" && plain) return;
        event.preventDefault();
        if (event.repeat || isComposingKey(event)) return;
        if (event.key === "Escape" && plain && !event.shiftKey) {
          setRecording(false);
          return;
        }
        const pressed = readShortcut(event);
        if (!pressed.complete) {
          recorder.setHeld(pressed.keys);
          return;
        }
        if (!recorder.allowSingleKeys && needsModifier(event)) return;
        recordedSpace.current = event.key === " ";
        recorder.setValue(pressed.keys);
        setRecording(false);
      }}
      onKeyUp={(event) => {
        onKeyUp?.(event);
        if (recording) recorder.setHeld(readModifiers(event));
        // Space presses a button on release, which would start recording again.
        if (event.key === " " && (recording || recordedSpace.current)) event.preventDefault();
        recordedSpace.current = false;
      }}
    />
  );
}

function readModifiers(event: Parameters<typeof readShortcut>[0]) {
  return readShortcut({
    key: "Shift",
    code: "",
    altKey: event.altKey,
    ctrlKey: event.ctrlKey,
    metaKey: event.metaKey,
    shiftKey: event.shiftKey,
  }).keys;
}

export type ShortcutRecorderValueProps = Omit<ComponentProps<"span">, "id"> & AsProp;

/** The shortcut, or the modifiers held so far. Its children, such as "Not set", show without one. */
export function ShortcutRecorderValue({ as, children, ...props }: ShortcutRecorderValueProps) {
  const { value, held, valueId } = useShortcutRecorderContext("ShortcutRecorderValue");
  const modifierKey = useModifierKey();
  const keys = held === "" ? value : held;
  // The button's name has to hold the text people see, for those who speak it to a computer.
  const visibleKeys = keys
    .split("+")
    .filter(Boolean)
    .map((key) => visibleKey(key, modifierKey))
    .join("+");

  const Part = partElement(as, "span");
  return (
    <Part
      data-comp0="shortcut-recorder-value"
      {...props}
      id={valueId}
      data-placeholder={dataAttr(keys === "")}
    >
      {keys === "" ? children : <KeybindingHint keys={keys} aria-label={visibleKeys} />}
    </Part>
  );
}
