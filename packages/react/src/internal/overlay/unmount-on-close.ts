import { useEffect, useState, type RefObject } from "react";

/**
 * Whether a surface should render its children. With `enabled` they mount when it opens and
 * unmount after it closes, once the surface's own exit transitions and animations have ended.
 * Call it after the hook that shows and hides the element, so its effect sees the closing state.
 */
export function useUnmountOnClose(
  enabled: boolean | undefined,
  open: boolean,
  ref: RefObject<HTMLElement | null>,
) {
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);

  useEffect(() => {
    if (!enabled || open || !present) return;
    let current = true;
    const animations = ref.current?.getAnimations?.() ?? [];
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (current) setPresent(false);
    });
    return () => {
      current = false;
    };
  }, [enabled, open, present, ref]);

  return !enabled || open || present;
}

export type UnmountOnCloseProps = {
  /** Mounts the children only while open, so each opening starts fresh. The surface element stays. */
  unmountOnClose?: boolean | undefined;
};
