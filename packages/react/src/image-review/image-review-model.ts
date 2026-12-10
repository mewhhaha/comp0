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

export function annotationStyle(annotation: ImageReviewAnnotation): CSSProperties {
  const position: CSSProperties = {
    position: "absolute",
    inset: "auto",
    left: `${annotation.x * 100}%`,
    top: `${annotation.y * 100}%`,
  };
  if (annotation.kind === "point") return { ...position, translate: "-50% -50%" };
  return {
    ...position,
    width: `${annotation.width * 100}%`,
    height: `${annotation.height * 100}%`,
  };
}
