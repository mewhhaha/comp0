import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { dataAttr, useControllableState } from "@comp0/core";
import { DialogContext, popoverAnchorName } from "../internal/overlay/index.js";
import { useWarnOnce } from "../internal/dev.js";
import { type RootProps, rootElement } from "../internal/polymorphic.js";
import { TourContext, type TourState, type TourStep } from "./tour-shared.js";
import { bindTourTarget } from "./tour-target.js";
export type { TourState, TourStep } from "./tour-shared.js";

export type TourProps = RootProps<{
  steps: readonly TourStep[];
  /** Index of the active step, or `null` while the tour is closed. */
  value?: number | null | undefined;
  defaultValue?: number | null | undefined;
  onChange?: ((step: number | null) => void) | undefined;
  children?: ReactNode | undefined;
}>;

export function Tour({
  as,
  steps,
  value: stepProp,
  defaultValue = null,
  onChange,
  children,
  ...props
}: TourProps) {
  const warn = useWarnOnce();
  if (steps.length === 0) {
    warn("Tour:no-steps", "Tour requires at least one step; received 0. The tour stays closed.");
  }
  const seenTargets = new Set<string>();
  for (const tourStep of steps) {
    if (!tourStep.target) {
      warn(
        `Tour:empty-target:${String(tourStep.title)}`,
        "Tour step targets must not be empty. The step has no target to anchor to.",
      );
    } else if (seenTargets.has(tourStep.target)) {
      warn(
        `Tour:duplicate-target:${tourStep.target}`,
        `Tour target "${tourStep.target}" is used by more than one step.`,
      );
    }
    seenTargets.add(tourStep.target);
  }
  const generatedId = useId();
  const triggerElement = useRef<HTMLElement | null>(null);
  const restoreFocus = useRef(false);
  const wasActive = useRef(false);
  const [targetElement, setTargetElement] = useState<HTMLElement | null>(null);
  const [stepIndex, setStepIndex] = useControllableState<number | null>({
    value: stepProp,
    defaultValue,
    onChange,
  });
  const stepInRange =
    stepIndex !== null && Number.isInteger(stepIndex) && stepIndex >= 0 && stepIndex < steps.length;
  if (stepIndex !== null && !stepInRange) {
    warn(
      `Tour:step-out-of-range:${stepIndex}:${steps.length}`,
      `Tour step must be null or an index from 0 to ${steps.length - 1}; received ${stepIndex}. The tour stays closed.`,
    );
  }
  const currentStep = stepInRange ? steps[stepIndex]! : null;
  const targetName = currentStep?.target;
  const triggerId = `${generatedId}-trigger`;
  const contentId = `${generatedId}-content`;
  const anchorName = popoverAnchorName(triggerId)!;

  useLayoutEffect(() => {
    if (!targetName) {
      setTargetElement(null);
      return;
    }
    const ownerDocument = triggerElement.current?.ownerDocument ?? document;
    return bindTourTarget({
      ownerDocument,
      targetName,
      anchorName,
      warn,
      onTarget: setTargetElement,
    });
  }, [anchorName, targetName, warn]);

  useLayoutEffect(() => {
    const active = stepIndex !== null;
    if (wasActive.current && !active && restoreFocus.current) triggerElement.current?.focus();
    if (!active) restoreFocus.current = false;
    wasActive.current = active;
  }, [stepIndex]);

  const close = () => {
    restoreFocus.current = true;
    setStepIndex(null);
  };
  const previous = () => {
    if (stepIndex === null || stepIndex === 0) return;
    setStepIndex(stepIndex - 1);
  };
  const next = () => {
    if (stepIndex === null) return;
    if (stepIndex === steps.length - 1) {
      close();
      return;
    }
    setStepIndex(stepIndex + 1);
  };
  const start = () => {
    restoreFocus.current = false;
    setStepIndex(0);
  };
  const open = currentStep !== null && targetElement !== null;
  let state: TourState | null = null;
  if (currentStep && stepIndex !== null) {
    state = {
      step: currentStep,
      stepIndex,
      stepCount: steps.length,
      first: stepIndex === 0,
      last: stepIndex === steps.length - 1,
      previous,
      next,
      close,
    };
  }

  const Root = rootElement(as);
  return (
    <DialogContext
      value={{
        contentId,
        open,
        triggerId,
        setOpen(nextOpen) {
          if (nextOpen) start();
          else close();
        },
        focusTrigger() {
          triggerElement.current?.focus();
        },
        setTriggerElement(element) {
          triggerElement.current = element;
        },
      }}
    >
      <TourContext
        value={{
          contentId,
          focusTrigger() {
            triggerElement.current?.focus();
          },
          open,
          state,
          start,
          triggerId,
          setTriggerElement(element) {
            triggerElement.current = element;
          },
        }}
      >
        <Root data-comp0="tour" {...props} data-open={dataAttr(open)}>
          {children}
        </Root>
      </TourContext>
    </DialogContext>
  );
}
