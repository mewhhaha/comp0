import { type ComponentProps } from "react";
import { type AsProp, partElement } from "../internal/polymorphic.js";

export type DescriptionListProps = ComponentProps<"dl"> & AsProp;

/** Native name–value associations, in document order. */
export function DescriptionList({ as, ...props }: DescriptionListProps) {
  const Part = partElement(as, "dl");
  return <Part data-comp0="description-list" {...props} />;
}

export type DescriptionGroupProps = ComponentProps<"div"> & AsProp;

/** Groups one or more terms followed by one or more values for layout. */
export function DescriptionGroup({ as, ...props }: DescriptionGroupProps) {
  const Part = partElement(as, "div");
  return <Part data-comp0="description-group" {...props} />;
}

export type DescriptionTermProps = ComponentProps<"dt"> & AsProp;

export function DescriptionTerm({ as, ...props }: DescriptionTermProps) {
  const Part = partElement(as, "dt");
  return <Part data-comp0="description-term" {...props} />;
}

export type DescriptionValueProps = ComponentProps<"dd"> & AsProp;

export function DescriptionValue({ as, ...props }: DescriptionValueProps) {
  const Part = partElement(as, "dd");
  return <Part data-comp0="description-value" {...props} />;
}
