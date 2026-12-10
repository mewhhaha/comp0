import { type CSSProperties } from "react";

/** Coordinates from the top-left of the image, expressed as fractions from 0 to 1. */
export type ImageReviewPoint = { x: number; y: number };

export type ImageReviewAnnotation =
  | (ImageReviewPoint & { kind: "point" })
  | (ImageReviewPoint & { kind: "region"; width: number; height: number });

export function clampPoint(x: number, y: number): ImageReviewPoint {
  return { x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)) };
}

export function regionBetween(
  first: ImageReviewPoint,
  second: ImageReviewPoint,
): Extract<ImageReviewAnnotation, { kind: "region" }> {
  return {
    kind: "region",
    x: Math.min(first.x, second.x),
    y: Math.min(first.y, second.y),
    width: Math.abs(second.x - first.x),
    height: Math.abs(second.y - first.y),
  };
}

function isFraction(value: number) {
  return Number.isFinite(value) && value >= 0 && value <= 1;
}

export function isValidAnnotation(annotation: ImageReviewAnnotation) {
  if (!isFraction(annotation.x) || !isFraction(annotation.y)) return false;
  if (annotation.kind === "point") return true;
  return (
    annotation.width > 0 &&
    annotation.height > 0 &&
    isFraction(annotation.x + annotation.width) &&
    isFraction(annotation.y + annotation.height)
  );
}

/**
 * Geometry as custom properties (percentages of the image box) so the consumer
 * decides how a marker is positioned, for example `left: var(--comp0-image-review-x)`.
 */
export function annotationStyle(annotation: ImageReviewAnnotation): CSSProperties {
  const style: Record<string, string> = {
    "--comp0-image-review-x": `${annotation.x * 100}%`,
    "--comp0-image-review-y": `${annotation.y * 100}%`,
  };
  if (annotation.kind === "region") {
    style["--comp0-image-review-width"] = `${annotation.width * 100}%`;
    style["--comp0-image-review-height"] = `${annotation.height * 100}%`;
  }
  return style as CSSProperties;
}
