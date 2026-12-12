"use client";

import { ExampleSkeleton } from "./ExampleSkeleton.js";
import { Suspense } from "react";
import { exampleRegistry } from "../../examples/registry.js";
import { cn } from "./cn.js";

type LiveExampleProps = {
  slug: string;
  title?: string | undefined;
  className?: string | undefined;
};

export function LiveExample({ slug, title = "Live example", className }: LiveExampleProps) {
  const Example = exampleRegistry[slug];

  return (
    <section
      className={cn(
        `
          docs-example docs-reveal grid min-h-40 min-w-0 max-w-full grid-cols-1
          content-center justify-items-center gap-3 rounded-xl border
          border-zinc-950/10 bg-white px-3 py-5 text-sm text-zinc-950
          sm:min-h-52 sm:px-8 sm:py-10
          dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-50
        `,
        className,
      )}
      aria-label={title}
    >
      <Suspense fallback={<ExampleSkeleton slug={slug} />}>
        {Example ? <Example /> : <p>Example unavailable.</p>}
      </Suspense>
    </section>
  );
}
