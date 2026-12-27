import { type FocusEvent } from "react";
import { createRequiredContext } from "../internal/context.js";
import { focusableWithin } from "../internal/focusable.js";
import { sameOrder } from "../internal/same-order.js";

export type ViewStackDirection = "forward" | "back";

/** The path on screen and how it came about. */
export type ViewStackMove = {
  /** The open views' values, from the first view to the current one. */
  path: readonly string[];
  /** The path before the last change of view, or null before the first one. */
  previous: readonly string[] | null;
  direction: ViewStackDirection | undefined;
};

/** The move that leads from the one on screen to `path`. */
export function nextMove(move: ViewStackMove, path: readonly string[]): ViewStackMove {
  if (sameOrder(move.path, path)) return move;
  const current = path.at(-1);
  // Only the views underneath changed, so nothing moves on screen.
  if (current === move.path.at(-1)) return { ...move, path };
  const returned = current !== undefined && move.path.includes(current);
  return { path, previous: move.path, direction: returned ? "back" : "forward" };
}

/**
 * The path from the first view to `value`. A view that was just left is no longer in the path but
 * may still be sliding out, so it answers from the path it was in.
 */
export function pathTo({ path, previous }: ViewStackMove, value: string): readonly string[] {
  const trail = path.includes(value) || !previous?.includes(value) ? path : previous;
  return trail.slice(0, trail.indexOf(value) + 1);
}

/** The path after opening `value` on top of `base`. A view already in it is returned to. */
export function openFrom(base: readonly string[], value: string): readonly string[] {
  const index = base.indexOf(value);
  return index === -1 ? [...base, value] : base.slice(0, index + 1);
}

/** The mounted titles, whose text names the way back. */
export function createTitles() {
  const elements = new Map<string, HTMLElement>();
  // A view may unmount while another covers it, so its last text is kept.
  const texts = new Map<string, string>();
  const listeners = new Set<() => void>();
  const read = (value: string) => {
    const text = elements.get(value)?.textContent?.replace(/\s+/g, " ").trim();
    if (text) texts.set(value, text);
    return texts.get(value);
  };
  return {
    read,
    register(value: string, element: HTMLElement) {
      elements.set(value, element);
      return () => {
        // Its text is not read here: a reused element already shows the next view's title.
        if (elements.get(value) === element) elements.delete(value);
      };
    },
    /** Keeps the title's text and tells the back buttons that it may read differently. */
    changed(value: string) {
      read(value);
      for (const listener of listeners) listener();
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

type ViewStackContextValue = {
  baseId: string;
  move: ViewStackMove;
  titles: ReturnType<typeof createTitles>;
  /** Each view spreads these, so the root knows whether focus left with a view. */
  onFocus: (event: FocusEvent<HTMLElement>) => void;
  onBlur: (event: FocusEvent<HTMLElement>) => void;
  /** Asks to show `path`, through the root's `onChange`, and to move focus with it. */
  go: (path: readonly string[]) => void;
  /** Gives focus to a view that mounted after the move that leads to it. */
  viewMounted: (value: string) => void;
};

export const [ViewStackContext, useViewStackContext] =
  createRequiredContext<ViewStackContextValue>("ViewStack");

/** The value of the view a part sits in. */
export const [ViewStackViewContext, useViewStackViewContext, useOptionalViewStackViewContext] =
  createRequiredContext<string>("ViewStackView");

export const viewId = (baseId: string, value: string) => `${baseId}-view-${value}`;

/**
 * Moves focus into a view: to the trigger that opened `returnedFrom` when coming back, else to
 * the title, so a screen reader reads where the user is, else to the view if it has a name, else
 * to its first control. A candidate that cannot take focus, such as a disabled trigger, is skipped.
 */
export function focusView(view: HTMLElement, returnedFrom: string | undefined) {
  const owned = `[data-comp0-owner="${CSS.escape(view.id)}"]`;
  const candidates: (HTMLElement | null)[] = [];
  if (returnedFrom !== undefined) {
    const triggers = `${owned}[data-value="${CSS.escape(returnedFrom)}"]`;
    candidates.push(...view.querySelectorAll<HTMLElement>(triggers));
  }
  candidates.push(view.querySelector(`[data-comp0="view-stack-title"]${owned}`));
  if (!view.matches("[aria-label], [aria-labelledby]")) candidates.push(...focusableWithin(view));
  candidates.push(view);

  // A view that is about to slide in starts outside its frame, and focus would scroll the frame
  // sideways to reach it. Vertical scrolling stays, so a tall list shows the item returned to.
  const scrolled: [Element, number][] = [];
  for (let element = view.parentElement; element; element = element.parentElement) {
    scrolled.push([element, element.scrollLeft]);
  }
  for (const candidate of candidates) {
    candidate?.focus();
    if (candidate && candidate.ownerDocument.activeElement === candidate) break;
  }
  for (const [element, left] of scrolled) {
    if (element.scrollLeft !== left) element.scrollLeft = left;
  }
}
