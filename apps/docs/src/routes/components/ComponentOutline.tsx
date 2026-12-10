"use client";

import { useEffect, useState } from "react";

const sections = [
  ["example", "Example"],
  ["anatomy", "Anatomy"],
  ["build", "Step by step"],
  ["keyboard", "Keyboard"],
  ["contract", "Forms and accessibility"],
  ["api", "API reference"],
] as const;

export type ComponentOutlineProps = {
  title: string;
  className?: string | undefined;
  compact?: boolean | undefined;
};

export function ComponentOutline({ title, className, compact = false }: ComponentOutlineProps) {
  const [active, setActive] = useState<string>();

  useEffect(() => {
    const targets = sections
      .map(([id]) => document.getElementById(id))
      .filter((target) => target !== null);
    const first = targets[0];
    if (!first) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const scrollMargin = Number.parseFloat(window.getComputedStyle(first).scrollMarginTop);
      const readingLine = Math.max(scrollMargin, window.innerHeight / 3);
      const fragment = targets.find((target) => `#${target.id}` === window.location.hash);
      // A fragment can land below its scroll margin as the example hydrates.
      const fragmentTop = fragment?.getBoundingClientRect().top;
      if (
        fragment &&
        fragmentTop !== undefined &&
        fragmentTop >= scrollMargin - 1 &&
        fragmentTop <= readingLine
      ) {
        setActive(fragment.id);
        return;
      }
      const scrollingElement = document.scrollingElement;
      const atEnd =
        scrollingElement !== null &&
        window.scrollY > 0 &&
        scrollingElement.scrollHeight - window.scrollY - window.innerHeight < 2;
      let current = first.id;
      for (const target of targets) {
        const top = target.getBoundingClientRect().top;
        if (top > (atEnd ? window.innerHeight : readingLine)) break;
        current = target.id;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(schedule);
    for (const target of targets) observer.observe(target);
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
    };
  }, []);

  const links = (
    <ol className="component-outline-links grid gap-1" role="list">
      {sections.map(([id, label]) => (
        <li key={id}>
          <a
            className="flex min-w-0 rounded-md px-2 py-1.5 text-base/7 text-zinc-500 outline-none hover:bg-zinc-950/5 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 sm:text-sm/6 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white dark:focus-visible:outline-teal-400"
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
