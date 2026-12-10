import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
} from "react";
import { dataAttr } from "@comp0/core";
import { isComposingKey } from "../internal/ime.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { normalizeHexColor, useColorPickerContext } from "./color-picker-shared.js";

export type ColorPickerInputProps = Omit<
  ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "disabled" | "name"
> &
  AsProp & {
    disabled?: boolean | undefined;
  };

export function ColorPickerInput({
  as,
  autoCapitalize,
  disabled,
  onBlur,
  onChange,
  onFocus,
  onKeyDown,
  spellCheck,
  ...props
}: ColorPickerInputProps) {
  const colorPicker = useColorPickerContext("ColorPickerInput");
  const [draft, setDraft] = useState(colorPicker.value);
  const [focused, setFocused] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const previousValueRef = useRef(colorPicker.value);
  const requestedValueRef = useRef<string | null>(null);
  const pendingExternalValueRef = useRef(false);
  const resolvedDisabled = Boolean(disabled || colorPicker.disabled);
  const normalizedDraft = normalizeHexColor(draft);

  useEffect(() => {
    if (previousValueRef.current !== colorPicker.value) {
      // Keep external changes pending until blur. Accepting an earlier edit
      // should leave any newer invalid draft available for correction.
      pendingExternalValueRef.current = requestedValueRef.current !== colorPicker.value;
      previousValueRef.current = colorPicker.value;
      requestedValueRef.current = null;
    }
    if (focused || (invalid && !pendingExternalValueRef.current)) return;
    pendingExternalValueRef.current = false;
    setDraft(colorPicker.value);
    setInvalid(false);
  }, [colorPicker.value, focused, invalid]);

  const requestValue = (value: string) => {
    if (value !== colorPicker.value) requestedValueRef.current = value;
    colorPicker.setValue(value);
  };

  const commit = () => {
    if (!normalizedDraft) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    requestValue(normalizedDraft);
  };

  const Part = partElement(as, "input");
  return (
    <Part
      data-comp0="color-picker-input"
      {...props}
      id={props.id ?? colorPicker.inputId}
      type="text"
      value={draft}
      disabled={resolvedDisabled}
      aria-invalid={props["aria-invalid"] ?? (invalid || undefined)}
      aria-label={props["aria-label"] ?? "Hex color"}
      autoCapitalize={autoCapitalize ?? "none"}
      spellCheck={spellCheck ?? false}
      data-disabled={dataAttr(resolvedDisabled)}
      data-invalid={dataAttr(invalid)}
      data-value={draft || undefined}
      onFocus={(event: FocusEvent<HTMLInputElement>) => {
        onFocus?.(event);
        if (!event.defaultPrevented) setFocused(true);
      }}
      onChange={(event: ChangeEvent<HTMLInputElement>) => {
        onChange?.(event);
        if (event.defaultPrevented) return;
        const nextDraft = event.currentTarget.value;
        setDraft(nextDraft);
        setInvalid(false);
        const normalized = normalizeHexColor(nextDraft);
        if (normalized) requestValue(normalized);
      }}
      onBlur={(event: FocusEvent<HTMLInputElement>) => {
        onBlur?.(event);
        if (event.defaultPrevented) return;
        commit();
        setFocused(false);
      }}
      onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || isComposingKey(event)) return;
        if (event.key === "Enter") {
          event.preventDefault();
          commit();
          event.currentTarget.select();
        }
        if (event.key === "Escape" && draft !== colorPicker.value) {
          event.preventDefault();
          setDraft(colorPicker.value);
          setInvalid(false);
        }
      }}
    />
  );
}
