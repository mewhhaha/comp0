import type { ReviewCoverageRange } from "./review-coverage-model.js";

/** How often the place on screen is read while something still needs to be seen. */
const sampleEvery = 250;

type Sample = { time: number; range: ReviewCoverageRange };

export type ScreenTarget = {
  element: HTMLElement;
  /** How long a stretch must stay on screen to count, in milliseconds. */
  dwell: () => number;
  /** Changes when the content does, which starts the clock again. "" while nothing is needed. */
  needs: () => string;
  onSeen: (range: ReviewCoverageRange) => void;
};

/**
 * The stretch that stayed on screen for the whole dwell time ending now, or null. `samples`
 * run from old to new without gaps.
 */
export function dwelt(samples: readonly Sample[], dwell: number): ReviewCoverageRange | null {
  const last = samples.at(-1);
  if (!last) return null;
  let [from, to] = last.range;
  for (let index = samples.length - 1; index >= 0; index -= 1) {
    const sample = samples[index]!;
    from = Math.max(from, sample.range[0]);
    to = Math.min(to, sample.range[1]);
    if (to <= from) return null;
    if (last.time - sample.time >= dwell) return [from, to];
  }
  return null;
}

/** The part of the element's height that is on screen, or null when it is cut off sideways. */
function visibleRange({
  boundingClientRect: box,
  intersectionRect: shown,
}: IntersectionObserverEntry): ReviewCoverageRange | null {
  if (shown.height <= 0 || shown.width < box.width / 2) return null;
  return [(shown.top - box.top) / box.height, (shown.bottom - box.top) / box.height];
}

/**
 * Notes which stretches of tall elements stay on screen. An IntersectionObserver takes
 * clipping by scrolling ancestors into account, but on its own it reports nothing while a
 * section taller than the screen scrolls by, so visible elements are observed afresh on a timer.
 */
export function createScreenTracker(document: Document) {
  const targets = new Map<Element, ScreenTarget>();
  const visible = new Map<Element, { needed: string; samples: Sample[] }>();
  let observer: IntersectionObserver | undefined;
  let timer: ReturnType<typeof setInterval> | undefined;

  function read(entries: IntersectionObserverEntry[]) {
    for (const entry of entries) {
      const target = targets.get(entry.target);
      if (!target) continue;
      if (!entry.isIntersecting || document.visibilityState !== "visible") {
        visible.delete(entry.target);
        continue;
      }
      const needed = target.needs();
      const range = visibleRange(entry);
      if (!range) {
        // Touching the edge already counts as intersecting, so the observer stays silent when
        // more of the element scrolls in. Keep reading it.
        visible.set(entry.target, { needed, samples: [] });
        continue;
      }
      const dwell = target.dwell();
      const known = visible.get(entry.target);
      const samples = known?.needed === needed ? known.samples : [];
      samples.push({ time: entry.time, range });
      // One sample at least as old as the dwell time is enough to measure it.
      while (samples.length > 1 && entry.time - samples[1]!.time >= dwell) samples.shift();
      visible.set(entry.target, { needed, samples });
      if (needed === "") continue;
      const seen = dwelt(samples, dwell);
      if (seen) target.onSeen(seen);
    }
    schedule();
  }

  function sample() {
    if (document.visibilityState !== "visible") {
      visible.clear();
      return;
    }
    for (const element of visible.keys()) {
      if (targets.get(element)?.needs() === "") continue;
      observer?.unobserve(element);
      observer?.observe(element);
    }
  }

  function schedule() {
    if (visible.size > 0) {
      timer ??= setInterval(sample, sampleEvery);
      return;
    }
    clearInterval(timer);
    timer = undefined;
  }

  // Time in a hidden tab does not count, and coming back starts the clock again.
  function restart() {
    visible.clear();
    schedule();
    if (document.visibilityState !== "visible") return;
    for (const element of targets.keys()) {
      observer?.unobserve(element);
      observer?.observe(element);
    }
  }

  return {
    observe(target: ScreenTarget) {
      if (typeof IntersectionObserver === "undefined") return () => {};
      if (!observer) {
        observer = new IntersectionObserver(read);
        document.addEventListener("visibilitychange", restart);
      }
      targets.set(target.element, target);
      observer.observe(target.element);
      return () => {
        targets.delete(target.element);
        visible.delete(target.element);
        observer?.unobserve(target.element);
        schedule();
        if (targets.size > 0) return;
        observer?.disconnect();
        observer = undefined;
        document.removeEventListener("visibilitychange", restart);
      };
    },
  };
}
