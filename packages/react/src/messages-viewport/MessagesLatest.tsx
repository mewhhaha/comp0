import type { ReactNode } from "react";
import { Button, type ButtonProps } from "../button/Button.js";
import { useMessagesFollowContext } from "./messages-viewport-shared.js";

export type MessagesLatestProps = Omit<
  ButtonProps,
  "children" | "command" | "commandfor" | "pending"
> & {
  /** The label, or a function that receives how many messages arrived since the reader left. */
  children?: ReactNode | ((unseen: number) => ReactNode);
};

/**
 * Returns to the newest message and follows again. It renders only while the reader is
 * away from the end. Place it beside MessagesViewport, not inside.
 */
export function MessagesLatest({ children, onClick, ...props }: MessagesLatestProps) {
  const { following, unseen, showLatest } = useMessagesFollowContext("MessagesLatest");
  if (following) return null;

  return (
    <Button
      data-comp0="messages-latest"
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) showLatest();
      }}
    >
      {typeof children === "function" ? children(unseen) : children}
    </Button>
  );
}
