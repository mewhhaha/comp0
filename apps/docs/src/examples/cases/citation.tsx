import { Citation, Citations, Source, Sources } from "@comp0/react";

const sources = [
  {
    value: "atlas",
    title: "The World Tea Atlas",
    href: "https://example.com/tea-atlas",
    detail: "Atlas Press, 2023",
  },
  {
    value: "farms",
    title: "Lowland Farms Survey",
    href: "https://example.com/lowland-farms",
    detail: "Journal of Agriculture, 2024",
  },
];

function Cite({ value }: { value: string }) {
  const number = sources.findIndex((source) => source.value === value) + 1;
  return (
    <Citation
      value={value}
      className="mx-0.5 inline-grid h-5 min-w-5 place-items-center rounded-full bg-teal-100 px-1.5 align-text-top text-xs font-semibold text-teal-900 no-underline outline-offset-2 outline-zinc-500 hover:bg-teal-200 focus-visible:outline-2 dark:bg-teal-900 dark:text-teal-100 dark:hover:bg-teal-800"
    >
      {number}
    </Citation>
  );
}

export function Example() {
  return (
    <Citations as="div" className="grid w-full max-w-lg gap-5">
      <p className="text-base leading-7 text-zinc-800 dark:text-zinc-200">
        High-altitude tea grows slowly, which concentrates its flavor
        <Cite value="atlas" />. Lowland estates trade that depth for yield
        <Cite value="farms" />, and both methods are widely used
        <Cite value="atlas" />.
      </p>
      <Sources aria-label="Sources" className="grid list-none gap-2 p-0 sm:grid-cols-2">
        {sources.map((source, index) => (
          <Source
            key={source.value}
            value={source.value}
            title={source.title}
            href={source.href}
            className="relative grid rounded-xl border border-zinc-950/10 p-3 pl-12 text-sm target:border-teal-600 target:bg-teal-50 dark:border-white/15 dark:target:border-teal-400 dark:target:bg-teal-950 [&>a]:rounded [&>a]:font-medium [&>a]:text-zinc-950 [&>a]:underline-offset-2 [&>a]:outline-zinc-500 [&>a]:hover:underline [&>a]:focus-visible:outline-2 dark:[&>a]:text-white"
          >
            <span className="text-zinc-600 dark:text-zinc-400">{source.detail}</span>
            <span
              aria-hidden="true"
              className="absolute top-3.5 left-3 grid size-6 place-items-center rounded-full bg-teal-100 text-xs font-semibold text-teal-900 dark:bg-teal-900 dark:text-teal-100"
            >
              {index + 1}
            </span>
          </Source>
        ))}
      </Sources>
    </Citations>
  );
}
