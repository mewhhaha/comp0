import { useEffect, useState } from "react";
import { ArrowPathIcon } from "@heroicons/react/16/solid";
import { BusyRegion, Button, Status } from "@comp0/react";

const notes = [
  { title: "Faster start", body: "The app opens in half the time on older phones." },
  { title: "Offline drafts", body: "Keep writing on the train. We sync when you are back." },
  { title: "Quieter alerts", body: "One summary each morning instead of twelve pings." },
];

export function Example() {
  const [shown, setShown] = useState(notes.length);
  const [finished, setFinished] = useState(false);
  const writing = shown < notes.length;

  useEffect(() => {
    if (!writing) return;
    const timer = setTimeout(() => {
      setShown(shown + 1);
      setFinished(shown + 1 === notes.length);
    }, 900);
    return () => clearTimeout(timer);
  }, [writing, shown]);

  function rewrite() {
    if (writing) return;
    setShown(0);
    setFinished(false);
  }

  return (
    <section
      aria-labelledby="busy-title"
      className="w-full max-w-md rounded-2xl border border-zinc-950/10 p-5 dark:border-white/15"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="busy-title" className="font-semibold text-zinc-950 dark:text-white">
          Release notes
        </h2>
        <Button
          onClick={rewrite}
          className="group flex items-center gap-1.5 rounded-full border border-zinc-950/15 px-3 py-1.5 text-sm font-medium text-zinc-950 outline-zinc-500 hover:bg-zinc-100 focus-visible:outline-2 dark:border-white/20 dark:text-white dark:hover:bg-white/10 shadow-xs"
        >
          <ArrowPathIcon
            data-spinning={writing || undefined}
            className="size-4 motion-safe:data-spinning:animate-spin"
          />
          Write again
        </Button>
      </div>
      <BusyRegion busy={writing} className="mt-4">
        <ul className="grid gap-4 text-sm">
          {notes.map((note, index) => {
            if (index >= shown) {
              return (
                <li
                  key={note.title}
                  aria-hidden="true"
                  className="grid h-11 content-center gap-2.5"
                >
                  <span className="h-2.5 w-28 rounded-full bg-zinc-200 motion-safe:animate-pulse dark:bg-zinc-700" />
                  <span className="h-2.5 w-4/5 rounded-full bg-zinc-200 motion-safe:animate-pulse dark:bg-zinc-700" />
                </li>
              );
            }
            return (
              <li key={note.title} className="min-h-11">
                <p className="font-medium text-zinc-950 dark:text-white">{note.title}</p>
                <p className="text-zinc-600 dark:text-zinc-400">{note.body}</p>
              </li>
            );
          })}
        </ul>
      </BusyRegion>
      <Status className="sr-only">{finished ? "Release notes ready." : ""}</Status>
    </section>
  );
}
