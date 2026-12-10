import { useLayoutEffect, useRef, type FocusEvent } from "react";
import { mayMoveFocus, useBusy } from "../internal/busy.js";
import { focusableWithin } from "../internal/focusable.js";

const navigationSelector = '[data-comp0="carousel-next"], [data-comp0="carousel-previous"]';
const carouselSelector = '[aria-roledescription="carousel"]';

/**
 * Keeps keyboard focus inside a carousel when Previous or Next disables at a boundary.
 * `onFocus` remembers which navigation button holds focus, `onBlur` forgets it unless the
 * blur came from the commit that disables the button, and the layout effect then hands focus
 * to the other navigation button, or to the next focusable control in the same carousel.
 */
export function useCarouselNavigationFocus() {
  const focused = useRef<HTMLElement | null>(null);
  const busy = useBusy();
  // No dependency array on purpose: the commit that disables the focused button is the trigger,
  // and `focused` is a ref, so there is no value to list. Adding deps would skip that commit.
  useLayoutEffect(() => {
    const button = focused.current;
    if (!button?.matches(":disabled") || !mayMoveFocus(busy)) return;
    const { activeElement, body } = button.ownerDocument;
    if (activeElement !== button && activeElement !== body) return;
    const root = button.closest<HTMLElement>(carouselSelector);
    if (!root) return;

    focused.current = null;
    const available = focusableWithin(root).filter(
      (control) =>
        control.tabIndex >= 0 &&
        !control.closest('[inert], [aria-disabled="true"]') &&
        control.closest(carouselSelector) === root,
    );
    const navigation = available.find((control) => control.matches(navigationSelector));
    if (navigation) {
      navigation.focus();
      if (navigation.ownerDocument.activeElement === navigation) return;
    }
    for (const control of available) {
      if (control === navigation) continue;
      control.focus();
      if (control.ownerDocument.activeElement === control) return;
    }
  });

  return {
    onFocus(event: FocusEvent<HTMLElement>) {
      const target = event.target as HTMLElement;
      focused.current = null;
      if (
        target.matches(navigationSelector) &&
        target.closest(carouselSelector) === event.currentTarget
      ) {
        focused.current = target;
      }
    },
    onBlur(event: FocusEvent<HTMLElement>) {
      const button = focused.current;
      if (!button || event.target !== button) return;
      const { relatedTarget } = event;
      if (relatedTarget && relatedTarget !== button.ownerDocument.body) {
        focused.current = null;
        return;
      }
      // A disabling commit can blur the button before the layout effect runs.
      queueMicrotask(() => {
        if (focused.current === button && !button.matches(":disabled")) focused.current = null;
      });
    },
  };
}
