import { type ReactNode } from "react";
import { useControllableState } from "@comp0/core";
import { type RootProps, rootElement } from "../internal/polymorphic.js";
import { type ImageReviewAnnotation } from "./image-review-model.js";
import { ImageReviewContext } from "./image-review-shared.js";

export type ImageReviewProps = RootProps<{
  children?: ReactNode | undefined;
  /** Selected or initially selected annotation identifier. */
  value?: string | undefined;
  defaultValue?: string | undefined;
  onChange?: ((value: string) => void) | undefined;
  /** Omit to browse existing annotations without creating new ones. */
  mode?: ImageReviewAnnotation["kind"] | undefined;
  /** Reports geometry so the host can collect a comment and save the annotation. */
  onCreate?: ((annotation: ImageReviewAnnotation) => void) | undefined;
}>;

export function ImageReview({
  as,
  children,
  value,
  defaultValue = "",
  onChange,
  mode,
  onCreate,
  ...props
}: ImageReviewProps) {
  const [selected, setSelected] = useControllableState({ value, defaultValue, onChange });
  const Root = rootElement(as);

  return (
    <ImageReviewContext value={{ value: selected, setValue: setSelected, mode, onCreate }}>
      <Root data-comp0="image-review" {...props} data-value={selected || undefined}>
        {children}
      </Root>
    </ImageReviewContext>
  );
}
