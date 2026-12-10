import { type CSSProperties, type RefCallback } from "react";
import { createRequiredContext } from "../internal/context.js";

export type VideoReviewSelection =
  | { kind: "frame"; time: number }
  | { kind: "segment"; start: number; end: number };

export type VideoReviewEdge = "frame" | "start" | "end";

export const firstFrame: VideoReviewSelection = { kind: "frame", time: 0 };

type VideoReviewContextValue = {
  duration: number;
  time: number;
  selection: VideoReviewSelection;
  annotation: string | null;
  setMedia: RefCallback<HTMLVideoElement>;
  seek: (time: number | "end") => void;
  capture: (edge: VideoReviewEdge) => void;
  selectAnnotation: (value: string, selection: VideoReviewSelection) => void;
};

export const [VideoReviewContext, useVideoReviewContext] =
  createRequiredContext<VideoReviewContextValue>("VideoReview");

function isTime(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export function clipTime(time: number, duration: number) {
  if (!isTime(time)) return 0;
  return Math.min(time, duration);
}

export function validSelection(selection: unknown): selection is VideoReviewSelection {
  if (!selection || typeof selection !== "object" || !("kind" in selection)) return false;
  if (selection.kind === "frame") return "time" in selection && isTime(selection.time);
  return (
    selection.kind === "segment" &&
    "start" in selection &&
    "end" in selection &&
    isTime(selection.start) &&
    isTime(selection.end) &&
    selection.end >= selection.start
  );
}

export function sameSelection(first: VideoReviewSelection, second: VideoReviewSelection) {
  if (first.kind === "frame") return second.kind === "frame" && first.time === second.time;
  return second.kind === "segment" && first.start === second.start && first.end === second.end;
}

export function selectionRange(selection: VideoReviewSelection) {
  if (selection.kind === "frame") return { start: selection.time, end: selection.time };
  return selection;
}

export function captureSelection(
  previous: VideoReviewSelection,
  edge: VideoReviewEdge,
  time: number,
): VideoReviewSelection {
  if (edge === "frame") return { kind: "frame", time };
  const { start, end } = selectionRange(previous);
  if (edge === "start") return { kind: "segment", start: time, end: Math.max(time, end) };
  return { kind: "segment", start: Math.min(start, time), end: time };
}

export function rangeStyle(selection: VideoReviewSelection, duration: number): CSSProperties {
  const { start, end } = selectionRange(selection);
  const position = (time: number) =>
    duration > 0 ? (clipTime(time, duration) / duration) * 100 : 0;
  return {
    "--comp0-video-review-start": `${position(start)}%`,
    "--comp0-video-review-end": `${position(end)}%`,
  } as CSSProperties;
}

export function formatTime(time: number) {
  const hundredths = Math.round(time * 100);
  const minutes = Math.floor(hundredths / 6000);
  const seconds = ((hundredths % 6000) / 100).toFixed(2).padStart(5, "0");
  return `${minutes}:${seconds}`;
}

export function describeSelection(selection: VideoReviewSelection) {
  if (selection.kind === "frame") return `Frame at ${formatTime(selection.time)}`;
  return `Segment from ${formatTime(selection.start)} to ${formatTime(selection.end)}`;
}
