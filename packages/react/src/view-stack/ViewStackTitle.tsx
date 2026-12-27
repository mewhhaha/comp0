import { useLayoutEffect, type ComponentProps } from "react";
import { useComposedRefs } from "@comp0/core";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { useViewStackContext, useViewStackViewContext, viewId } from "./view-stack-shared.js";

export type ViewStackTitleProps = ComponentProps<"h2"> & AsProp;

/** The view's heading. It takes focus when the view opens, and names the way back to it. */
export function ViewStackTitle({ as, ref, ...props }: ViewStackTitleProps) {
  const { baseId, titles } = useViewStackContext("ViewStackTitle");
  const value = useViewStackViewContext("ViewStackTitle");
  const titleRef = useComposedRefs<HTMLHeadingElement>(ref, (element) => {
    if (element) return titles.register(value, element);
  });
  useLayoutEffect(() => titles.changed(value));

  const Part = partElement(as, "h2");
  return (
    <Part
      data-comp0="view-stack-title"
      tabIndex={-1}
      {...props}
      ref={titleRef}
      data-comp0-owner={viewId(baseId, value)}
    />
  );
}
