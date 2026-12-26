import { useLayoutEffect, useRef, type FocusEvent } from "react";
import { useEventCallback } from "@comp0/core";

/**
 * Remembers which element inside a part holds focus, so the part can tell later that the page
 * lost it. Browsers send no reliable blur when a focused element is hidden, disabled, or
 * removed, so the record outlives that, while a blur the user caused clears it.
 */
export function useHeldFocus() {
  const heldRef = useRef<HTMLElement | null>(null);
  return {
    heldRef,
    onFocus(event: FocusEvent<HTMLElement>) {
      heldRef.current = event.target;
    },
    onBlur(event: FocusEvent<HTMLElement>) {
      const element = event.target;
      if (event.relatedTarget) {
        heldRef.current = null;
        return;
      }
      // Leaving the window also blurs, but the document still calls the element active.
      queueMicrotask(() => {
        // Focus may have reached another element of the part by now.
        if (heldRef.current !== element) return;
        if (element.isConnected && element.ownerDocument.activeElement !== element) {
          heldRef.current = null;
        }
      });
    },
  };
}

/** Whether focus is on nothing in particular: the page body, or no element at all. */
export function isFocusLost({ activeElement, body }: Document) {
  return !activeElement || activeElement === body;
}

/**
 * Moves focus to `target`, or to where `focus` puts it inside `target`. While a modal dialog that
 * holds focus is still open, such as a confirmation whose answer led here, nothing behind it can
 * take focus. Then the move waits for the dialog to close and applies if that left focus nowhere.
 */
export function focusBehindDialog(target: HTMLElement, focus = () => target.focus()) {
  const dialog = document.activeElement?.closest("dialog[open]");
  focus();
  if (!dialog || dialog.contains(target) || !dialog.contains(document.activeElement)) return;
  dialog.addEventListener(
    "close",
    () => {
      // The browser takes focus off an element of the closed dialog only when it next renders.
      if (isFocusLost(document) || dialog.contains(document.activeElement)) focus();
    },
    { once: true },
  );
}

/**
 * Hands focus on when a part that holds it leaves the page because the user's own
 * action made it unnecessary, such as an Approve button once the decision landed.
 * Spread the handlers on the part that leaves. `next` runs after the commit that
 * removed it, and only when focus really was lost, so it never takes focus from
 * something else; that is why it also runs inside a busy region.
 *
 * Pass `hidden` for a part that can also leave by hiding while it stays in the page.
 */
export function useFocusHandoff(next: () => void, hidden = false) {
  const { heldRef, onFocus, onBlur } = useHeldFocus();
  const handOff = useEventCallback(next);

  useLayoutEffect(() => {
    const element = heldRef.current;
    if (!hidden || !element) return;
    heldRef.current = null;
    // The browser moves focus off a hidden element only when it next renders.
    const { ownerDocument } = element;
    if (ownerDocument.activeElement === element || isFocusLost(ownerDocument)) handOff();
  }, [handOff, heldRef, hidden]);

  useLayoutEffect(
    () => () => {
      const element = heldRef.current;
      if (!element) return;
      queueMicrotask(() => {
        if (element.isConnected || !isFocusLost(element.ownerDocument)) return;
        heldRef.current = null;
        handOff();
      });
    },
    [handOff, heldRef],
  );

  return { onFocus, onBlur };
}
