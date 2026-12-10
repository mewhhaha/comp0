import { type TextReviewAnchor } from "./text-review-shared.js";

const contextLength = 32;

export function createTextAnchor(
  text: string,
  start: number,
  end: number,
): TextReviewAnchor | null {
  if (start < 0 || end <= start || end > text.length) return null;
  const exact = text.slice(start, end);
  if (!exact.trim()) return null;

  return {
    start,
    end,
    exact,
    prefix: text.slice(Math.max(0, start - contextLength), start),
    suffix: text.slice(end, end + contextLength),
  };
}

/** A textarea exposes each CRLF pair as one LF, but anchors use the original text. */
export function textareaSourceOffset(text: string, offset: number) {
  let source = offset;
  for (
    let pair = text.indexOf("\r\n");
    pair >= 0 && pair < source;
    pair = text.indexOf("\r\n", pair + 2)
  ) {
    source += 1;
  }
  return source;
}

export function selectionAnchor(content: HTMLElement, selection: Selection) {
  if (
    selection.rangeCount !== 1 ||
    !content.contains(selection.anchorNode) ||
    !content.contains(selection.focusNode)
  ) {
    return undefined;
  }
  if (selection.isCollapsed) return null;
  const selected = selection.getRangeAt(0);
  const before = content.ownerDocument.createRange();
  before.selectNodeContents(content);
  before.setEnd(selected.startContainer, selected.startOffset);
  const start = before.toString().length;
  return createTextAnchor(content.textContent ?? "", start, start + selected.toString().length);
}

function resolveOffset(text: string, anchor: TextReviewAnchor) {
  const { exact, start, end, prefix, suffix } = anchor;
  if (!exact.trim()) return null;
  if (
    start >= 0 &&
    text.slice(start, end) === exact &&
    text.slice(0, start).endsWith(prefix) &&
    text.startsWith(suffix, end)
  ) {
    return start;
  }

  let best: number | null = null;
  let bestScore = -1;
  for (let offset = text.indexOf(exact); offset >= 0; offset = text.indexOf(exact, offset + 1)) {
    const prefixMatches = text.slice(0, offset).endsWith(prefix);
    const suffixMatches = text.startsWith(suffix, offset + exact.length);
    const score = (prefixMatches ? prefix.length : 0) + (suffixMatches ? suffix.length : 0);
    if (score > bestScore) {
      best = offset;
      bestScore = score;
    } else if (score === bestScore) {
      best = null;
    }
  }
  return best;
}

export function textRangeResolver(content: HTMLElement, text: string) {
  const document = content.ownerDocument;
  const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
  const nodes: { node: Node; start: number; end: number }[] = [];
  let length = 0;
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const end = length + (node.textContent?.length ?? 0);
    if (end > length) nodes.push({ node, start: length, end });
    length = end;
  }

  return (anchor: TextReviewAnchor) => {
    const start = resolveOffset(text, anchor);
    if (start === null || start < 0) return null;
    const end = start + anchor.exact.length;
    const first = nodes.find((entry) => entry.end > start);
    const last = nodes.find((entry) => entry.end >= end);
    if (!first || !last) return null;

    const range = document.createRange();
    range.setStart(first.node, start - first.start);
    range.setEnd(last.node, end - last.start);
    return range;
  };
}

export function paintRanges(document: Document, name: string, ranges: Range[], priority: number) {
  const view = document.defaultView;
  const registry = view?.CSS?.highlights;
  if (!registry || !view?.Highlight || ranges.length === 0) return;
  let highlight = registry.get(name);
  if (!highlight) {
    highlight = new view.Highlight();
    highlight.priority = priority;
    registry.set(name, highlight);
  }

  for (const range of ranges) highlight.add(range);
  return () => {
    for (const range of ranges) highlight.delete(range);
    if (highlight.size === 0 && registry.get(name) === highlight) registry.delete(name);
  };
}

export function revealRange(range: Range) {
  const start = range.startContainer.parentElement;
  const view = start?.ownerDocument.defaultView;
  if (!start || !view) return;
  start.scrollIntoView?.({ block: "nearest", inline: "nearest" });

  // Scroll to the selected line inside each ancestor, using its visible client box.
  for (let element: HTMLElement | null = start; element; element = element.parentElement) {
    const { overflowX, overflowY } = view.getComputedStyle(element);
    const horizontal = /auto|scroll/.test(overflowX);
    const vertical = /auto|scroll/.test(overflowY);
    if (!horizontal && !vertical) continue;
    const line = range.getClientRects()[0];
    if (!line) break;
    const bounds = element.getBoundingClientRect();
    const left = bounds.left + element.clientLeft;
    const top = bounds.top + element.clientTop;
    if (horizontal) element.scrollLeft += horizontalReveal(line, left, left + element.clientWidth);
    if (vertical && (line.top < top || line.bottom > top + element.clientHeight)) {
      element.scrollTop += line.top - top - element.clientHeight / 3;
    }
  }
  const line = range.getClientRects()[0];
  if (!line) return;
  const vertical = line.top < 0 || line.bottom > view.innerHeight;
  const horizontal = horizontalReveal(line, 0, view.innerWidth);
  if (vertical || horizontal)
    view.scrollBy(horizontal, vertical ? line.top - view.innerHeight / 3 : 0);
}

function horizontalReveal(line: DOMRect, left: number, right: number) {
  if (line.left < left) return line.left - left;
  if (line.right > right) return Math.min(line.right - right, line.left - left);
  return 0;
}
