import { createRequiredContext } from "../internal/context.js";
import { type ImageReviewAnnotation } from "./image-review-model.js";

type ImageReviewContextValue = {
  value: string | null;
  setValue: (value: string) => void;
  mode: ImageReviewAnnotation["kind"] | undefined;
  onCreate: ((annotation: ImageReviewAnnotation) => void) | undefined;
};

export const [ImageReviewContext, useImageReviewContext] =
  createRequiredContext<ImageReviewContextValue>("ImageReview");

export const [ImageReviewSurfaceContext, useImageReviewSurfaceContext] = createRequiredContext<{
  preview: ImageReviewAnnotation | undefined;
}>("ImageReviewSurface");
