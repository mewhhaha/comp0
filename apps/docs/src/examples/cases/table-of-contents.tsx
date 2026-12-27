import { useRef } from "react";
import { TableOfContents, TableOfContentsLink } from "@comp0/react";

const sections = [
  {
    id: "toc-pack",
    title: "What to pack",
    text: "Bring a wind-proof layer even in July. The upper deck is cold once the boat leaves the bay, and the wind finds every gap in a jumper. A small bag is easier than a case, because the stairs are steep and the lockers are narrow.",
  },
  {
    id: "toc-board",
    title: "Boarding",
    text: "Gates close ten minutes before departure. Foot passengers board first, then bicycles, then cars. Keep your ticket at hand, since it is checked once on the quay and again at the stairs.",
  },
  {
    id: "toc-crossing",
    title: "The crossing",
    text: "The first hour follows the coast, so sit on the landward side for the lighthouse. After that the boat turns to open water. The café opens once the pilot has left and closes half an hour before land.",
  },
  {
    id: "toc-arrive",
    title: "Arriving",
    text: "Cars leave first. The bus to the old town waits for the last foot passenger.",
  },
];

export function Example() {
  const viewport = useRef<HTMLElement>(null);
  return (
    <div className="grid w-full max-w-xl gap-4 text-base sm:grid-cols-[9rem_1fr] sm:text-sm">
      <TableOfContents viewport={viewport}>
        <ol className="grid border-l border-zinc-950/15 dark:border-white/15">
          {sections.map(({ id, title }) => (
            <li key={id}>
              <TableOfContentsLink
                value={id}
                className="-ml-px block border-l-2 border-transparent py-1.5 pl-3 text-zinc-600 hover:text-zinc-950 data-current:border-teal-600 data-current:font-medium data-current:text-zinc-950 dark:text-zinc-400 dark:hover:text-white dark:data-current:border-teal-400 dark:data-current:text-white"
              >
                {title}
              </TableOfContentsLink>
            </li>
          ))}
        </ol>
      </TableOfContents>
      <section
        ref={viewport}
        aria-label="Ferry guide"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the keyboard scrolls it
        tabIndex={0}
        className="h-64 scroll-pt-4 overflow-y-auto rounded-xl border border-zinc-950/10 bg-white p-4 motion-safe:scroll-smooth dark:border-white/10 dark:bg-zinc-900"
      >
        {sections.map(({ id, title, text }) => (
          <section key={id} id={id} className="pb-6 last:pb-0">
            <h3 className="font-semibold text-zinc-950 dark:text-white">{title}</h3>
            <p className="mt-1 leading-relaxed text-zinc-700 dark:text-zinc-300">{text}</p>
          </section>
        ))}
      </section>
    </div>
  );
}
