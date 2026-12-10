"use client";

import { useSyncExternalStore } from "react";

const sections = [
  ["example", "Example"],
  ["anatomy", "Anatomy"],
  ["build", "Step by step"],
  ["keyboard", "Keyboard"],
  ["contract", "Forms and accessibility"],
  ["api", "API reference"],
] as const;

// The page mounts two outlines (the compact one and the sidebar), so the current section is one
// shared store fed by a single IntersectionObserver, started with the first outline and stopped
// with the last. A section is current once its top has passed a line a third of the way down the
// viewport (the observed region reaches far above the viewport, so every passed section counts)
// and the last passed section wins.
const listeners = new Set<() => void>();
let current: string | undefined;
let stopObserving: (() => void) | undefined;

function setCurrent(next: string | undefined) {
  if (next === current) return;
  current = next;
  for (const listener of listeners) listener();
}

function startObserving() {
  const targets = sections.flatMap(([id]) => document.getElementById(id) ?? []);
  const passed = new Set<Element>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) passed.add(entry.target);
        else passed.delete(entry.target);
      }
      let next = targets[0]?.id;
      for (const target of targets) if (passed.has(target)) next = target.id;
      setCurrent(next);
    },
    { rootMargin: "100000px 0px -66% 0px" },
  );
  for (const target of targets) observer.observe(target);
  return () => {
    observer.disconnect();
    current = undefined;
  };
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  stopObserving ??= startObserving();
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    stopObserving?.();
    stopObserving = undefined;
  };
}

function readCurrent() {
  return current;
}

export type ComponentOutlineProps = {
  title: string;
  className?: string | undefined;
  compact?: boolean | undefined;
};

export function ComponentOutline({ title, className, compact = false }: ComponentOutlineProps) {
  const active = useSyncExternalStore(subscribe, readCurrent, () => undefined);

  const links = (
    <ol className="grid gap-1" role="list">
      {sections.map(([id, label]) => (
        <li key={id}>
          <a
            className="flex min-w-0 rounded-md px-2 py-1.5 text-base/7 text-zinc-500 outline-none hover:bg-zinc-950/5 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 sm:text-sm/6 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white dark:focus-visible:outline-teal-400 aria-[current=location]:font-bold aria-[current=location]:text-zinc-950 aria-[current=location]:underline aria-[current=location]:underline-offset-4 dark:aria-[current=location]:text-white"
            href={`#${id}`}
            aria-current={active === id ? "location" : undefined}
          >
            {label}
          </a>
        </li>
      ))}
    </ol>
  );

  if (compact) {
    return (
      <details
        className={`rounded-xl border border-zinc-950/10 p-4 dark:border-white/10 ${className ?? ""}`}
      >
        <summary className="min-h-12 cursor-pointer py-2 text-base/7 font-medium text-zinc-950 outline-none focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:text-white dark:focus-visible:outline-teal-400">
          On this page
        </summary>
        <div className="mt-2 border-t border-zinc-950/10 pt-3 dark:border-white/10">{links}</div>
      </details>
    );
  }

  return (
    <nav aria-label={`On this ${title} page`} className={className}>
      <p className="text-sm/6 font-semibold text-zinc-950 dark:text-white">On this page</p>
      <div className="mt-3 border-l border-zinc-950/10 pl-3 dark:border-white/10">{links}</div>
    </nav>
  );
}
