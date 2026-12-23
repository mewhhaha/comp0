import { useRef, useState, type ReactNode } from "react";
import { type RootProps, rootElement } from "../internal/polymorphic.js";
import { MessagesFollowContext } from "./messages-viewport-shared.js";

export type MessagesFollowProps = RootProps<{ children?: ReactNode | undefined }>;

/** Connects a MessagesViewport with the MessagesLatest button beside it. */
export function MessagesFollow({ as, ...props }: MessagesFollowProps) {
  const [following, setFollowing] = useState(true);
  const [unseen, setUnseen] = useState(0);
  const viewport = useRef<HTMLElement | null>(null);

  const context = {
    following,
    unseen,
    setFollowing,
    setUnseen,
    setViewport(element: HTMLElement | null) {
      viewport.current = element;
    },
    showLatest() {
      setFollowing(true);
      setUnseen(0);
      // The button that called this leaves the page, so focus moves to what it revealed.
      viewport.current?.focus({ preventScroll: true });
    },
  };

  const Root = rootElement(as);
  return (
    <MessagesFollowContext value={context}>
      <Root data-comp0="messages-follow" {...props} />
    </MessagesFollowContext>
  );
}
