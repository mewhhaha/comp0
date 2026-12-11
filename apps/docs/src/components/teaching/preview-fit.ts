type Box = { left: number; top: number; right: number; bottom: number };

const ownsItsBox = "svg, img, video, canvas, input, select, textarea, progress, meter, hr";

function intersect(a: Box, b: Box): Box {
  return {
    left: Math.max(a.left, b.left),
    top: Math.max(a.top, b.top),
    right: Math.min(a.right, b.right),
    bottom: Math.min(a.bottom, b.bottom),
  };
}

function paintsItsBox(element: Element, style: CSSStyleDeclaration) {
  if (element.matches(ownsItsBox)) return true;
  if (style.backgroundImage !== "none" || style.boxShadow !== "none") return true;
  if (!/^(transparent|rgba\(0, 0, 0, 0\))$/.test(style.backgroundColor)) return true;
  return style.borderStyle !== "none" && style.borderWidth !== "0px";
}

/**
 * The smallest box around everything an element visibly paints: text, media,
 * controls, and filled or bordered boxes, cut off where a scroller clips them.
 * Layout boxes do not count, so a left-aligned button in a full-width column
 * measures as the button.
 */
export function inkBox(root: Element): Box | undefined {
  let ink: Box | undefined;

  function add(rect: Box, clip: Box) {
    const box = intersect(rect, clip);
    const width = box.right - box.left;
    const height = box.bottom - box.top;
    // A pixel or two in both directions is visually hidden text, not something to look at.
    if (width <= 0 || height <= 0 || (width <= 2 && height <= 2)) return;
    ink = {
      left: Math.min(ink?.left ?? Infinity, box.left),
      top: Math.min(ink?.top ?? Infinity, box.top),
      right: Math.max(ink?.right ?? -Infinity, box.right),
      bottom: Math.max(ink?.bottom ?? -Infinity, box.bottom),
    };
  }

  function visit(element: Element, clip: Box) {
    if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return;
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    if (paintsItsBox(element, style)) add(rect, clip);
    if (element.matches(ownsItsBox)) return;
    const inner = style.overflow === "visible" ? clip : intersect(rect, clip);
    for (const child of element.childNodes) {
      if (child instanceof Element) visit(child, inner);
      if (!(child instanceof Text) || !child.data.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(child);
      add(range.getBoundingClientRect(), inner);
    }
  }

  const everywhere = { left: -Infinity, top: -Infinity, right: Infinity, bottom: Infinity };
  for (const child of root.children) visit(child, everywhere);
  return ink;
}

const padding = 16;
const largest = 0.9;
/** Below this, text is too small to recognize; a taller example is cropped instead. */
const smallest = 0.55;

/**
 * Centers and shrinks `stage` so its ink fits inside `frame`. An example too
 * tall to stay legible keeps its top edge and reports that it was cropped.
 */
export function fitPreview(frame: HTMLElement, stage: HTMLElement) {
  stage.style.transform = "none";
  const ink = inkBox(stage);
  if (!ink) return { cropped: false };
  const origin = stage.getBoundingClientRect();
  const width = ink.right - ink.left;
  const height = ink.bottom - ink.top;
  const widthScale = Math.min(largest, (frame.clientWidth - padding * 2) / width);
  const heightScale = (frame.clientHeight - padding * 2) / height;
  const scale = Math.min(widthScale, Math.max(smallest, heightScale));
  const cropped = scale > heightScale;
  const x = (frame.clientWidth - width * scale) / 2 - (ink.left - origin.left) * scale;
  let y = (frame.clientHeight - height * scale) / 2;
  if (cropped) y = padding;
  y -= (ink.top - origin.top) * scale;
  stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  return { cropped };
}
