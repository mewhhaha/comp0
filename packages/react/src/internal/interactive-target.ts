const interactive =
  "a[href], button, input, select, textarea, summary, [role=button], [contenteditable]:not([contenteditable=false])";

/** True when an event target is, or sits inside, a control that handles its own pointer input. */
export function isInteractiveTarget(target: EventTarget | null) {
  return target instanceof Element && target.closest(interactive) !== null;
}
