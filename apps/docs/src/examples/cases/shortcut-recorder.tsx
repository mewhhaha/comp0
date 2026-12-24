import { useEffect, useState } from "react";
import { XMarkIcon } from "@heroicons/react/16/solid";
import {
  Label,
  matchesShortcut,
  ShortcutRecorder,
  ShortcutRecorderClear,
  ShortcutRecorderStatus,
  ShortcutRecorderTrigger,
  ShortcutRecorderValue,
  Status,
  TextField,
} from "@comp0/react";

const commands = [
  { id: "search", name: "Search" },
  { id: "note", name: "New note" },
];

export function Example() {
  const [shortcuts, setShortcuts] = useState<Record<string, string>>({
    search: "Mod+Shift+F",
    note: "",
  });
  const [ran, setRan] = useState("Press a shortcut to try it.");

  useEffect(() => {
    const run = (event: KeyboardEvent) => {
      const command = commands.find(({ id }) => matchesShortcut(event, shortcuts[id] ?? ""));
      if (!command) return;
      event.preventDefault();
      setRan(`${command.name} ran.`);
    };
    window.addEventListener("keydown", run);
    return () => window.removeEventListener("keydown", run);
  }, [shortcuts]);

  const takenBy = (id: string) => {
    const others = commands.filter((command) => command.id !== id && shortcuts[command.id]);
    return Object.fromEntries(others.map((command) => [shortcuts[command.id], command.name]));
  };

  return (
    <div className="grid w-full max-w-sm gap-4 text-base text-zinc-900 sm:text-sm dark:text-zinc-100">
      {commands.map(({ id, name }) => (
        <TextField key={id} as="div">
          <Label className="mb-1 block font-medium">{name}</Label>
          <ShortcutRecorder
            value={shortcuts[id] ?? ""}
            onChange={(keys) => setShortcuts((all) => ({ ...all, [id]: keys }))}
            taken={takenBy(id)}
            className="grid grid-cols-[1fr_auto] items-center gap-x-1"
          >
            <ShortcutRecorderTrigger className="flex min-h-11 items-center rounded-lg border border-zinc-950/15 bg-white px-3 py-2 text-left shadow-xs hover:bg-zinc-50 data-recording:border-teal-600 data-recording:bg-teal-50 dark:border-white/15 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:data-recording:border-teal-400 dark:data-recording:bg-teal-950">
              <ShortcutRecorderValue className="data-placeholder:text-zinc-600 dark:data-placeholder:text-zinc-400 [&_kbd]:mx-0.5 [&_kbd]:rounded [&_kbd]:border [&_kbd]:border-zinc-950/15 [&_kbd]:px-1.5 [&_kbd]:py-0.5 dark:[&_kbd]:border-white/20">
                Not set
              </ShortcutRecorderValue>
            </ShortcutRecorderTrigger>
            <ShortcutRecorderClear
              aria-label={`Clear the ${name} shortcut`}
              className="grid size-11 place-items-center rounded-lg text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <XMarkIcon className="size-4" />
            </ShortcutRecorderClear>
            <ShortcutRecorderStatus className="col-span-full mt-1 min-h-6 text-sm text-zinc-600 data-conflict:text-amber-800 dark:text-zinc-400 dark:data-conflict:text-amber-300" />
          </ShortcutRecorder>
        </TextField>
      ))}
      <Status className="text-zinc-600 dark:text-zinc-400">{ran}</Status>
    </div>
  );
}
