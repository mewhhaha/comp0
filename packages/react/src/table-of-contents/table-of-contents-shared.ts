import type { Collection } from "@comp0/core";
import { createRequiredContext } from "../internal/context.js";

type TableOfContentsContextValue = {
  /** The links in document order; each key is the id of the section it leads to. */
  links: Collection;
  current: string;
  /** Marks a section as current until the reader scrolls away from it. */
  follow: (value: string) => void;
};

export const [TableOfContentsContext, useTableOfContentsContext] =
  createRequiredContext<TableOfContentsContextValue>("TableOfContents");

function pixels(value: string) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * The section being read: the last one whose start has reached the line that following its
 * link would scroll it to. `scroll-margin-top` and `scroll-padding-top` move that line, so a
 * sticky header is accounted for by the same CSS that keeps it from covering headings.
 */
export function sectionInView(sections: readonly HTMLElement[], viewport: HTMLElement | null) {
  const first = sections[0];
  const view = first?.ownerDocument.defaultView;
  if (!first || !view) return "";
  const scroller = viewport ?? first.ownerDocument.documentElement;
  const top = viewport ? viewport.getBoundingClientRect().top + viewport.clientTop : 0;
  const line = top + pixels(view.getComputedStyle(scroller).scrollPaddingTop);

  let current = "";
  for (const section of sections) {
    const margin = pixels(view.getComputedStyle(section).scrollMarginTop);
    // Scroll offsets are rounded, so a section can stop a fraction of a pixel short.
    if (section.getBoundingClientRect().top - margin > line + 1) break;
    current = section.id;
  }

  // Short sections at the end can never reach the line, so the end of the scroll is the last one.
  const scrollable = scroller.scrollHeight - scroller.clientHeight;
  if (scrollable > 0 && scroller.scrollTop >= scrollable - 1) return sections.at(-1)!.id;
  return current;
}
