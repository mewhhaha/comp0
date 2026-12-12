import { VisuallyHidden } from "@comp0/react";

export function Example() {
  return (
    <button
      type="button"
      className="rounded-lg px-4 py-2.5 text-sm bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 sm:py-2 font-medium shadow-xs"
    >
      Notifications <VisuallyHidden>(3 unread)</VisuallyHidden>
    </button>
  );
}
