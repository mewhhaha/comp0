import { createRequiredContext } from "../internal/context.js";

export type TextReviewAnchor = {
  /** Offsets in UTF-16 code units within TextReviewContent's textContent. */
  start: number;
  end: number;
  exact: string;
  prefix: string;
  suffix: string;
};

export type TextReviewAnnotation = {
  id: string;
  anchor: TextReviewAnchor;
};

type TextReviewContextValue = {
  activeId: string | null;
  text: string;
  canHighlight: boolean;
  setContent: (element: HTMLElement | null) => void;
  selectOffsets: (start: number, end: number) => void;
  addHighlight: () => void;
  activate: (id: string, reveal: boolean) => void;
  activateAt: (x: number, y: number) => void;
};

export const [TextReviewContext, useTextReviewContext] =
  createRequiredContext<TextReviewContextValue>("TextReview");
