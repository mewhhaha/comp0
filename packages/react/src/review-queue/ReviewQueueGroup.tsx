import { useId, useLayoutEffect, useRef, type ComponentProps } from "react";
import { dataAttr, useComposedRefs } from "@comp0/core";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import {
  ReviewQueueScopeContext,
  useReviewQueueContext,
  useReviewQueueScope,
} from "./review-queue-shared.js";

export type ReviewQueueGroupProps = ComponentProps<"div"> &
  AsProp & {
    /** The items in the group, also when they are folded away and not rendered. */
    values: readonly string[];
  };

/**
 * Items that are alike. A ReviewQueueApprove or ReviewQueueReject directly inside decides
 * every item of the group that is still waiting. Name it with a ReviewQueueTitle or an
 * `aria-label`.
 */
export function ReviewQueueGroup({ as, values, ref, ...props }: ReviewQueueGroupProps) {
  const titleId = useId();
  const element = useRef<HTMLDivElement>(null);
  const { decisions, registerGroup } = useReviewQueueContext("ReviewQueueGroup");
  const groupRef = useComposedRefs<HTMLDivElement>(ref, element);
  const titled = props["aria-label"] === undefined && props["aria-labelledby"] === undefined;

  useLayoutEffect(() => {
    if (element.current) return registerGroup(element.current, values);
  }, [registerGroup, values]);

  const Part = partElement(as, "div");
  return (
    <ReviewQueueScopeContext value={{ kind: "group", values, titleId, titled }}>
      <Part
        data-comp0="review-queue-group"
        tabIndex={-1}
        aria-labelledby={titled ? titleId : undefined}
        {...props}
        ref={groupRef}
        role={props.role ?? "group"}
        data-decided={dataAttr(values.every((value) => decisions[value]))}
      />
    </ReviewQueueScopeContext>
  );
}

export type ReviewQueueTitleProps = Omit<ComponentProps<"span">, "id"> & AsProp;

/** Names the item or group it is in, and tells its buttons apart from those of the others. */
export function ReviewQueueTitle({ as, ...props }: ReviewQueueTitleProps) {
  const { titleId } = useReviewQueueScope("ReviewQueueTitle");
  const Part = partElement(as, "span");
  return <Part data-comp0="review-queue-title" {...props} id={titleId} />;
}
