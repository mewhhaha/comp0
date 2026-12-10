import { type Warn } from "../internal/dev.js";

const targetSelector = "[data-tour-target]";

type TourTargetBinding = {
  ownerDocument: Document;
  targetName: string;
  anchorName: string;
  warn: Warn;
  onTarget: (target: HTMLElement | null) => void;
};

/**
 * Anchors the tour to the element marked `data-tour-target` with `targetName`, and follows it
 * while that element is added, removed, or re-marked. The bound element gets the anchor name and
 * `data-tour-active`, and gets its previous values back when it is replaced or the binding ends.
 */
export function bindTourTarget({
  ownerDocument,
  targetName,
  anchorName,
  warn,
  onTarget,
}: TourTargetBinding) {
  let target: HTMLElement | null | undefined;
  let restoreTarget: (() => void) | undefined;

  function syncTarget() {
    const matches = Array.from(ownerDocument.querySelectorAll<HTMLElement>(targetSelector)).filter(
      (element) => element.getAttribute("data-tour-target") === targetName,
    );
    if (matches.length !== 1) {
      const outcome = matches.length > 0 ? "The first match was used." : "The step stays hidden.";
      warn(
        `Tour:target-matches:${targetName}:${matches.length}`,
        `Tour target "${targetName}" must match exactly one element; found ${matches.length}. ${outcome}`,
      );
    }

    const next = matches[0] ?? null;
    if (next === target) return;

    restoreTarget?.();
    restoreTarget = undefined;
    target = next;
    if (next) restoreTarget = markTarget(next, anchorName);
    onTarget(next);
  }

  syncTarget();
  const observer = new MutationObserver((records) => {
    const changed = records.some(
      (record) =>
        record.type === "attributes" ||
        [...record.addedNodes, ...record.removedNodes].some(containsTargetMarker),
    );
    if (changed) syncTarget();
  });
  observer.observe(ownerDocument, {
    subtree: true,
    childList: true,
    attributeFilter: ["data-tour-target"],
  });
  return () => {
    observer.disconnect();
    restoreTarget?.();
  };
}

function markTarget(element: HTMLElement, anchorName: string) {
  const previousAnchorName = element.style.getPropertyValue("anchor-name");
  const previousAnchorPriority = element.style.getPropertyPriority("anchor-name");
  const previousActiveAttribute = element.getAttribute("data-tour-active");
  element.style.setProperty("anchor-name", anchorName);
  element.setAttribute("data-tour-active", "");
  element.scrollIntoView?.({ block: "nearest", inline: "nearest" });

  return () => {
    if (element.style.getPropertyValue("anchor-name") === anchorName) {
      if (previousAnchorName) {
        element.style.setProperty("anchor-name", previousAnchorName, previousAnchorPriority);
      } else {
        element.style.removeProperty("anchor-name");
      }
    }
    if (previousActiveAttribute === null) element.removeAttribute("data-tour-active");
    else element.setAttribute("data-tour-active", previousActiveAttribute);
  };
}

function containsTargetMarker(node: Node) {
  if (node.nodeType !== Node.ELEMENT_NODE) return false;
  const element = node as Element;
  return element.matches(targetSelector) || element.querySelector(targetSelector) !== null;
}
