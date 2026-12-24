import { useEffect, useEffectEvent, useRef, type ComponentProps, type RefObject } from "react";
import { useCollection, useControllableState } from "@comp0/core";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { sectionInView, TableOfContentsContext } from "./table-of-contents-shared.js";

/** How long scrolling must pause before a followed link stops holding the highlight. */
const scrollPause = 150;

export type TableOfContentsProps<T extends string = string> = Omit<
  ComponentProps<"nav">,
  "defaultValue" | "onChange"
> &
  AsProp & {
    /** The id of the section being read, or "" above the first one. It follows the scroll. */
    value?: T | "" | undefined;
    defaultValue?: NoInfer<T> | "" | undefined;
    /** Receives the id of the section the reader reached. */
    onChange?: ((value: T | "") => void) | undefined;
    /** The element that scrolls the sections. Defaults to the page. */
    viewport?: RefObject<HTMLElement | null> | undefined;
  };

/**
 * Links to the sections of a page that mark the one being read. The mark follows the scroll
 * and never moves focus. Sections are found by id, so they can sit anywhere on the page.
 */
export function TableOfContents<T extends string = string>({
  as,
  value,
  defaultValue,
  onChange,
  viewport,
  "aria-label": ariaLabel,
  ...props
}: TableOfContentsProps<T>) {
  const links = useCollection();
  const [current, setCurrent] = useControllableState<string>({
    value,
    defaultValue: defaultValue ?? "",
    onChange: onChange as ((value: string) => void) | undefined,
  });
  const followed = useRef<"scrolling" | "settled" | null>(null);
  const pause = useRef<ReturnType<typeof setTimeout>>(undefined);

  const settleSoon = () => {
    clearTimeout(pause.current);
    pause.current = setTimeout(() => {
      if (followed.current) followed.current = "settled";
    }, scrollPause);
  };
  const follow = (next: string) => {
    followed.current = "scrolling";
    setCurrent(next);
    // The section may already be in place, and then no scroll follows.
    settleSoon();
  };
  const read = useEffectEvent(() => {
    if (followed.current) return;
    const sections: HTMLElement[] = [];
    for (const link of links.items()) {
      const section = link.element?.ownerDocument.getElementById(link.key);
      if (section) sections.push(section);
    }
    if (sections.length > 0) setCurrent(sectionInView(sections, viewport?.current ?? null));
  });
  const onScroll = useEffectEvent(() => {
    // The scroll a followed link started passes other sections on its way.
    if (followed.current === "scrolling") {
      settleSoon();
      return;
    }
    followed.current = null;
    read();
  });

  useEffect(() => {
    let frame = 0;
    const readSoon = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => read());
    };
    let scrollFrame = 0;
    const scrolled = () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        onScroll();
      });
    };
    const scroller = viewport?.current ?? document;
    scroller.addEventListener("scroll", scrolled, { passive: true });
    window.addEventListener("resize", readSoon);
    const unsubscribe = links.subscribe(readSoon);
    readSoon();
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(scrollFrame);
      clearTimeout(pause.current);
      scroller.removeEventListener("scroll", scrolled);
      window.removeEventListener("resize", readSoon);
      unsubscribe();
    };
  }, [links, viewport]);

  let label = ariaLabel;
  if (label === undefined && props["aria-labelledby"] === undefined) label = "On this page";

  const Part = partElement(as, "nav");
  return (
    <TableOfContentsContext value={{ links, current, follow }}>
      <Part data-comp0="table-of-contents" {...props} aria-label={label} />
    </TableOfContentsContext>
  );
}
