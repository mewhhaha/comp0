import { type ComponentPropsWithRef, type ElementType, type MouseEvent } from "react";
import { dataAttr, useComposedRefs } from "@comp0/core";
import { partElement } from "../internal/polymorphic.js";
import { useTableOfContentsContext } from "./table-of-contents-shared.js";

type TableOfContentsLinkOwnProps = {
  /** The id of the section the link leads to. It is also the default `href`. */
  value: string;
};

/** Generic over `as` so router links keep their own props, such as `to`. */
export type TableOfContentsLinkProps<TElement extends ElementType = "a"> =
  TableOfContentsLinkOwnProps &
    Omit<ComponentPropsWithRef<TElement>, keyof TableOfContentsLinkOwnProps | "as"> & {
      as?: TElement | undefined;
    };

/** A link to one section. It is marked while the reader is in that section. */
export function TableOfContentsLink<TElement extends ElementType = "a">({
  as,
  value,
  onClick,
  ref,
  ...props
}: TableOfContentsLinkProps<TElement>) {
  const { links, current, follow } = useTableOfContentsContext("TableOfContentsLink");
  const isCurrent = current === value;
  const composedRef = useComposedRefs<HTMLAnchorElement>(ref, (element) => {
    if (!element) return;
    links.register({ key: value, textValue: "", element });
    return () => {
      links.unregister(value, element);
    };
  });

  const Part = partElement(as, "a");
  return (
    <Part
      data-comp0="table-of-contents-link"
      href={as === undefined || as === "a" ? `#${value}` : undefined}
      {...props}
      ref={composedRef}
      aria-current={isCurrent ? "location" : undefined}
      data-current={dataAttr(isCurrent)}
      data-value={value}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event);
        // A modified click opens the section somewhere else and leaves this page where it is.
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (!event.defaultPrevented) follow(value);
      }}
    />
  );
}
