import { useEffect, useEffectEvent, useRef, type ComponentProps } from "react";
import { useComposedRefs } from "@comp0/core";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { coverageAttributes, useReviewCoverageContext } from "./review-coverage-shared.js";

export type ReviewCoverageSectionProps = ComponentProps<"section"> &
  AsProp & {
    /** Which part this is, one of the keys of `revisions`. */
    value: string;
    /**
     * How long something must stay on screen to count as seen, in milliseconds. Defaults to
     * 1000. Give dense text more.
     */
    dwell?: number | undefined;
  };

/**
 * A part that is looked at. Each stretch of its height counts once it has stayed on screen for
 * the dwell time, so scrolling past does not. Name it with `aria-label` or `aria-labelledby`.
 */
export function ReviewCoverageSection({
  as,
  value,
  dwell = 1000,
  style,
  ref,
  ...props
}: ReviewCoverageSectionProps) {
  const element = useRef<HTMLElement>(null);
  const coverage = useReviewCoverageContext("ReviewCoverageSection");
  const { needs, see, register, tracker } = coverage;
  const sectionRef = useComposedRefs<HTMLElement>(ref, element);
  const readDwell = useEffectEvent(() => dwell);

  useEffect(() => {
    if (!element.current) return;
    const unregister = register(value, element.current);
    const unobserve = tracker().observe({
      element: element.current,
      dwell: () => readDwell(),
      needs: () => needs(value),
      onSeen: (range) => see(value, range),
    });
    return () => {
      unobserve();
      unregister();
    };
  }, [value, needs, see, register, tracker]);

  const { style: coverageStyle, ...attributes } = coverageAttributes(coverage, value);
  const Part = partElement(as, "section");
  return (
    <Part
      data-comp0="review-coverage-section"
      tabIndex={-1}
      {...props}
      ref={sectionRef}
      style={{ ...style, ...coverageStyle }}
      {...attributes}
    />
  );
}
