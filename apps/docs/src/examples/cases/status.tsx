import { useState } from "react";
import { Button, Status } from "@comp0/react";

export function Example() {
  const [saved, setSaved] = useState(false);
  return (
    <div className="flex w-full max-w-80 flex-col items-center gap-3 text-base sm:text-sm">
      <Button
        className="min-h-10 rounded-lg px-3 py-2 font-medium bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 outline-offset-2 focus-visible:outline-2 focus-visible:outline-zinc-500 dark:focus-visible:outline-teal-300 shadow-xs"
        onClick={() => setSaved(true)}
      >
        Save draft
      </Button>
      <Status className="empty:sr-only w-full rounded-lg text-teal-950 not-empty:border not-empty:border-teal-700/25 not-empty:bg-teal-50 not-empty:p-3 dark:text-teal-100 dark:not-empty:border-teal-400/25 dark:not-empty:bg-teal-950">
        {saved ? "Draft saved." : ""}
      </Status>
    </div>
  );
}
