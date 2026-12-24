import { useId, useRef, useState, type ComponentProps } from "react";
import { dataAttr, useControllableState } from "@comp0/core";
import { useFieldContext } from "../field/field-shared.js";
import { useFormReset } from "../internal/form-control-state.js";
import { FormValue } from "../internal/form-value.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { normalizeShortcut } from "./shortcut-keys.js";
import { ShortcutRecorderContext } from "./shortcut-recorder-shared.js";

export type ShortcutRecorderProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> &
  AsProp & {
    /** The shortcut as KeybindingHint writes it, such as `Mod+Shift+K`, or "" for none. */
    value?: string | undefined;
    defaultValue?: string | undefined;
    /** Receives the recorded shortcut. `Mod` is Command on Apple platforms and Control elsewhere. */
    onChange?: ((value: string) => void) | undefined;
    /**
     * Shortcuts in use, each with the name of what it does. Leave out the command being
     * edited. Recording one of them still changes the value, and the parts show the conflict.
     */
    taken?: Readonly<Record<string, string>> | undefined;
    /**
     * Accepts a letter, digit, or symbol with no modifier. Single keys fire while someone
     * dictates or types, so WCAG 2.1.4 asks for a way to turn them off or change them.
     */
    allowSingleKeys?: boolean | undefined;
    /** Submits the shortcut with a form under this name. */
    name?: string | undefined;
    disabled?: boolean | undefined;
  };

/**
 * Records a keyboard shortcut by pressing it. Recording starts and ends on the trigger, so
 * the keys never reach the page's own shortcuts. Match the result with `matchesShortcut`.
 */
export function ShortcutRecorder({
  as,
  children,
  value: valueProp,
  defaultValue = "",
  onChange,
  taken,
  allowSingleKeys = false,
  name,
  disabled: disabledProp,
  ...props
}: ShortcutRecorderProps) {
  const field = useFieldContext();
  const baseId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [recording, setRecording] = useState(false);
  const [held, setHeld] = useState("");
  const [value, setValue, valueState] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange,
  });
  useFormReset({ controlRef: triggerRef, state: valueState, readValue: () => value });

  const disabled = Boolean(disabledProp ?? field?.disabled);
  let conflict = "";
  if (value !== "" && taken) {
    const keys = normalizeShortcut(value);
    const match = Object.keys(taken).find((other) => normalizeShortcut(other) === keys);
    if (match !== undefined) conflict = taken[match]!;
  }

  const Part = partElement(as, "div");
  return (
    <ShortcutRecorderContext
      value={{
        value,
        setValue,
        recording: recording && !disabled,
        setRecording(next) {
          setRecording(next);
          setHeld("");
        },
        held,
        setHeld,
        conflict,
        allowSingleKeys,
        disabled,
        statusId: `${baseId}-status`,
        valueId: `${baseId}-value`,
        triggerRef,
      }}
    >
      <Part
        data-comp0="shortcut-recorder"
        {...props}
        data-recording={dataAttr(recording && !disabled)}
        data-conflict={dataAttr(conflict !== "")}
        data-disabled={dataAttr(disabled)}
        data-value={value || undefined}
      >
        <>
          {children}
          <FormValue name={name} value={value} disabled={disabled} />
        </>
      </Part>
    </ShortcutRecorderContext>
  );
}
