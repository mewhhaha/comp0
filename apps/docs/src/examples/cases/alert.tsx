import { useState } from "react";
import { Alert, Button } from "@comp0/react";

export function Example() {
  const [failed, setFailed] = useState(false);
  return (
    <div className="flex w-full max-w-80 flex-col items-center gap-3 text-base sm:text-sm">
      <Button
        className="min-h-10 rounded-lg px-3 py-2 font-medium bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 outline-offset-2 focus-visible:outline-2 focus-visible:outline-zinc-500 dark:focus-visible:outline-teal-300 shadow-xs"
        onClick={() => setFailed(true)}
      >
        Process payment
      </Button>
      {failed && (
        <Alert className="w-full rounded-lg border border-red-600/30 bg-red-50 p-3 text-red-900 dark:border-red-400/30 dark:bg-red-950 dark:text-red-100">
          Payment failed. Check the card details and try again.
        </Alert>
      )}
    </div>
  );
}
