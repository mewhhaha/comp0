import { useEffect, useRef, useState } from "react";
import {
  Carousel,
  CarouselNext,
  CarouselPrevious,
  CarouselSlide,
  CarouselViewport,
  Status,
} from "@comp0/react";

const articles = ["Spring planting", "Growing herbs", "Saving seeds"];

export function Example() {
  const [index, setIndex] = useState(0);
  const viewportRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);
  const scrollTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function select(next: number) {
    indexRef.current = next;
    setIndex(next);
  }

  // Keep the current slide aligned when the viewport resizes.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const observer = new ResizeObserver(() => {
      viewport.scrollLeft = indexRef.current * viewport.clientWidth;
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => clearTimeout(scrollTimer.current), []);

  return (
    <Carousel
      aria-label="Gardening articles"
      className="w-full max-w-sm"
      dir="ltr"
      loop
      value={index}
      onChange={(next) => {
        clearTimeout(scrollTimer.current);
        const viewport = viewportRef.current;
        if (viewport) viewport.scrollLeft = next * viewport.clientWidth;
        select(next);
      }}
    >
      <div className="mb-2 flex gap-2">
        <CarouselPrevious className="rounded border border-zinc-400 px-3 py-2 text-sm outline-teal-600 focus-visible:outline-2 dark:border-white/30 dark:outline-teal-400">
          Previous
        </CarouselPrevious>
        <CarouselNext className="rounded border border-zinc-400 px-3 py-2 text-sm outline-teal-600 focus-visible:outline-2 dark:border-white/30 dark:outline-teal-400">
          Next
        </CarouselNext>
      </div>
      <CarouselViewport
        ref={viewportRef}
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- A labelled group names the scrollport without adding a region landmark.
        role="group"
        aria-label="Article slides"
        tabIndex={0}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded border border-zinc-400 outline-teal-600 focus-visible:outline-2 dark:border-white/30 dark:outline-teal-400"
        onScroll={(event) => {
          const viewport = event.currentTarget;
          clearTimeout(scrollTimer.current);
          scrollTimer.current = setTimeout(() => {
            if (!viewport.clientWidth) return;
            const nearest = Math.round(viewport.scrollLeft / viewport.clientWidth);
            select(Math.max(0, Math.min(articles.length - 1, nearest)));
          }, 120);
        }}
      >
        {articles.map((article) => (
          <CarouselSlide
            key={article}
            className="grid min-h-28 w-full shrink-0 snap-start place-items-center bg-teal-50 p-4 text-center text-sm font-medium text-teal-950 dark:bg-teal-950 dark:text-teal-50"
          >
            {article}
          </CarouselSlide>
        ))}
      </CarouselViewport>
      <Status className="mt-2 text-sm">{`${index + 1} of ${articles.length}: ${articles[index]}`}</Status>
    </Carousel>
  );
}
