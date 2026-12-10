import { type ComponentProps } from "react";
import { useComposedRefs } from "@comp0/core";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { useVideoReviewContext } from "./video-review-shared.js";

export type VideoReviewMediaProps = ComponentProps<"video"> & AsProp;

export function VideoReviewMedia({ as, ref, controls = true, ...props }: VideoReviewMediaProps) {
  const { setMedia } = useVideoReviewContext("VideoReviewMedia");
  const composed = useComposedRefs(ref, setMedia);
  const Part = partElement(as, "video");
  // The host supplies captions or another equivalent for the media it provides.
  return <Part data-comp0="video-review-media" {...props} ref={composed} controls={controls} />;
}
