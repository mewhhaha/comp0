import { useSyncExternalStore, type ComponentProps, type FocusEvent } from "react";
import { dataAttr } from "@comp0/core";
import { useIsCollectionPass } from "../internal/collection-pass.js";
import { focusBehindDialog, useFocusHandoff } from "../internal/focus-handoff.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { stepsPairIds, useStepsContext } from "./steps-shared.js";

export type StepsPanelProps = Omit<ComponentProps<"div">, "id" | "role"> &
  AsProp & {
    /** Identity that pairs this panel with its item through the root's value. */
    value: string;
    role?: "region" | "group" | undefined;
  };

/**
 * Content for one step; hidden unless its value is the current step. When a control inside it
 * moves to another step, focus goes to that step's panel instead of being lost with this one.
 */
export function StepsPanel({
  as,
  value,
  role = "region",
  onFocus,
  onBlur,
  ...props
}: StepsPanelProps) {
  const steps = useStepsContext("StepsPanel");
  const { status, value: controlledValue } = steps;
  const isCurrent = () => (controlledValue ?? status.current()) === value;
  // A primitive per panel, so an uncontrolled move re-renders only the two panels it flips.
  const current = useSyncExternalStore(status.subscribe, isCurrent, isCurrent);
  const handoff = useFocusHandoff(() => {
    const { panelId } = stepsPairIds(steps.baseId, controlledValue ?? status.current());
    const next = document.getElementById(panelId);
    if (next) focusBehindDialog(next);
  }, !current);
  // Panels hold no items, so the collection pass skips them and whatever they contain.
  const collecting = useIsCollectionPass();
  if (collecting) return null;
  const { itemId, panelId } = stepsPairIds(steps.baseId, value);

  const Part = partElement(as, "div");
  return (
    <Part
      data-comp0="steps-panel"
      // Takes focus from the panel it replaces, without being a Tab stop.
      tabIndex={-1}
      {...props}
      onFocus={(event: FocusEvent<HTMLDivElement>) => {
        onFocus?.(event);
        handoff.onFocus(event);
      }}
      onBlur={(event: FocusEvent<HTMLDivElement>) => {
        onBlur?.(event);
        handoff.onBlur(event);
      }}
      id={panelId}
      role={role}
      aria-labelledby={props["aria-labelledby"] ?? itemId}
      hidden={!current}
      data-current={dataAttr(current)}
    />
  );
}
