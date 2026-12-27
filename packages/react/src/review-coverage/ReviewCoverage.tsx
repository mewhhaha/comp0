import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useControllableState } from "@comp0/core";
import { type RootProps, rootElement } from "../internal/polymorphic.js";
import {
  addSeen,
  firstGap,
  partCoverage,
  type ReviewCoverageRange,
  type ReviewCoverageRevisions,
  type ReviewCoverageValue,
} from "./review-coverage-model.js";
import { ReviewCoverageContext } from "./review-coverage-shared.js";
import { createScreenTracker } from "./screen-tracker.js";

function scrollParent(element: HTMLElement): Element {
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (
      node.scrollHeight > node.clientHeight &&
      /auto|scroll/.test(getComputedStyle(node).overflowY)
    ) {
      return node;
    }
  }
  return document.scrollingElement ?? document.documentElement;
}

export type ReviewCoverageProps<T extends string = string> = RootProps<{
  /** Every part that needs review, with the revision it is at now, such as a hash or a number. */
  revisions: ReviewCoverageRevisions<T>;
  /** What the person has seen so far. Save it to go on later. */
  value?: ReviewCoverageValue<T> | undefined;
  defaultValue?: ReviewCoverageValue<NoInfer<T>> | undefined;
  onChange?: ((value: ReviewCoverageValue<T>) => void) | undefined;
  /** Parts whose current revision a model or a test has checked. It never counts as seen. */
  machineChecked?: readonly NoInfer<T>[] | undefined;
  children?: ReactNode | undefined;
}>;

/**
 * Keeps track of what a person has really looked at: the stretches of each section that
 * stayed on screen, and the stretches of a recording that were played. When a part gets a new
 * revision, only that part has to be looked at again.
 */
export function ReviewCoverage<T extends string = string>({
  as,
  revisions,
  value: valueProp,
  defaultValue = {},
  onChange,
  machineChecked = [],
  children,
  ...props
}: ReviewCoverageProps<T>) {
  const [value, setValue] = useControllableState<ReviewCoverageValue>({
    value: valueProp,
    defaultValue: defaultValue as ReviewCoverageValue,
    onChange: onChange as ((value: ReviewCoverageValue) => void) | undefined,
  });
  const elements = useRef(new Map<string, HTMLElement>());
  const tracker = useRef<ReturnType<typeof createScreenTracker>>(undefined);
  const latest = useRef({ value, revisions: revisions as ReviewCoverageRevisions });

  // Every render, so a change the app refused does not linger here.
  useLayoutEffect(() => {
    latest.current = { value, revisions };
  });

  // Made once: observers and media keep these for as long as they are mounted.
  const [stable] = useState(() => ({
    see(part: string, range: ReviewCoverageRange) {
      const { value: seen, revisions: now } = latest.current;
      const revision = now[part];
      if (revision === undefined) return;
      const next = addSeen(seen, part, revision, range);
      if (next === seen) return;
      // Several parts can report before the next render.
      latest.current = { value: next, revisions: now };
      setValue(next);
    },
    needs(part: string) {
      const { value: seen, revisions: now } = latest.current;
      const revision = now[part];
      if (revision === undefined) return "";
      if (partCoverage(seen[part], revision).state === "seen") return "";
      return `revision ${revision}`;
    },
    tracker() {
      if (!tracker.current) tracker.current = createScreenTracker(document);
      return tracker.current;
    },
    register(part: string, element: HTMLElement) {
      elements.current.set(part, element);
      return () => {
        if (elements.current.get(part) === element) elements.current.delete(part);
      };
    },
    jump(part: string) {
      const element = elements.current.get(part);
      if (!element) return;
      const { value: seen, revisions: now } = latest.current;
      const gap = firstGap(seen[part], now[part] ?? "");
      element.focus({ preventScroll: true });
      if (element instanceof HTMLMediaElement) {
        if (Number.isFinite(element.duration)) element.currentTime = gap * element.duration;
        element.scrollIntoView?.({ block: "center" });
        return;
      }
      element.scrollIntoView?.({ block: "start", behavior: gap > 0 ? "instant" : "auto" });
      if (gap > 0) {
        scrollParent(element).scrollBy({ top: gap * element.offsetHeight, behavior: "instant" });
      }
    },
  }));

  const Root = rootElement(as);
  return (
    <ReviewCoverageContext value={{ value, revisions, machineChecked, ...stable }}>
      <Root data-comp0="review-coverage" {...props}>
        {children}
      </Root>
    </ReviewCoverageContext>
  );
}
