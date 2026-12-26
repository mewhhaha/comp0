import { useLayoutEffect, useRef, type FocusEvent } from "react";
import { useEventCallback } from "@comp0/core";

/** The open modal dialog around an element. Nothing behind it can take focus until it closes. */
function modalAround(element: Element | null) {
  const dialog = element?.closest<HTMLDialogElement>("dialog[open]");
  return dialog?.matches(":modal") ? dialog : null;
}

/** Whether focus is on nothing in particular: the page body, or no element at all. */
export function isFocusLost({ activeElement, body }: Document) {
  return !activeElement || activeElement === body;
}

/**
 * Whether focus still belongs to `element`, which may be gone from the screen: it is there, it
 * went nowhere, or it is in a modal dialog opened from there, such as a confirmation.
 */
export function isFocusLeftBy(element: Element) {
  const { activeElement } = element.ownerDocument;
  if (activeElement === element || isFocusLost(element.ownerDocument)) return true;
  const modal = modalAround(activeElement);
  return modal !== null && !modal.contains(element);
}

/**
 * Remembers which element inside a part holds focus, so the part can tell later that the page
 * lost it. A focused element that is hidden, disabled or removed takes focus with it, and so
 * does one that opened a modal dialog, so the record outlives those. A blur the user caused
 * clears it.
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
      const next = event.relatedTarget;
      if (next) {
        const modal = modalAround(next);
        if (!modal || modal.contains(element)) heldRef.current = null;
        return;
      }
      // Leaving the window also blurs, but the document still calls the element active.
      queueMicrotask(() => {
        // Focus may have reached another element of the part by now.
        if (heldRef.current !== element || !element.isConnected) return;
        if (element.matches(":disabled") || element.closest("[hidden], [inert]")) return;
        if (element.ownerDocument.activeElement !== element) heldRef.current = null;
      });
    },
  };
}

/**
 * Runs `focus`, and again when the modal dialog that holds focus closes, if there is one: while a
 * confirmation whose answer led here is still open, nothing behind it can take focus. `focus`
 * looks up its target itself, since that may have changed by then.
 */
export function focusBehindDialog(focus: () => void) {
  const dialog = modalAround(document.activeElement);
  focus();
  if (!dialog?.contains(document.activeElement)) return;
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
    // Waits for the rest of the commit, so `next` sees what replaced the part.
    const leave = () => {
      const element = heldRef.current;
      if (!element) return;
      queueMicrotask(() => {
        if (element.isConnected && !element.closest("[hidden]")) return;
        if (heldRef.current !== element || !isFocusLeftBy(element)) return;
        heldRef.current = null;
        handOff();
      });
    };
    if (hidden) leave();
    return leave;
  }, [handOff, heldRef, hidden]);

  return { onFocus, onBlur };
}
