import { Tab, TabList, TabPanel, Tabs } from "@comp0/react";
import { CodeBracketIcon, EyeIcon } from "@heroicons/react/16/solid";

export function Example() {
  return (
    <Tabs as="div" className="w-full max-w-sm" defaultValue="preview">
      <TabList
        aria-label="Example view"
        className="grid grid-cols-2 gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-900"
      >
        <Tab
          className="flex items-center justify-center gap-2 rounded-lg py-1.5 text-sm font-medium text-zinc-600 not-data-selected:hover:text-zinc-950 data-selected:bg-zinc-900 data-selected:text-white dark:text-zinc-400 dark:not-data-selected:hover:text-white dark:data-selected:bg-zinc-100 dark:data-selected:text-zinc-950 forced-colors:data-selected:bg-[Highlight] forced-colors:data-selected:text-[HighlightText] forced-colors:data-selected:forced-color-adjust-none"
          value="preview"
        >
          <EyeIcon aria-hidden="true" className="size-4" /> Preview
        </Tab>
        <Tab
          className="flex items-center justify-center gap-2 rounded-lg py-1.5 text-sm font-medium text-zinc-600 not-data-selected:hover:text-zinc-950 data-selected:bg-zinc-900 data-selected:text-white dark:text-zinc-400 dark:not-data-selected:hover:text-white dark:data-selected:bg-zinc-100 dark:data-selected:text-zinc-950 forced-colors:data-selected:bg-[Highlight] forced-colors:data-selected:text-[HighlightText] forced-colors:data-selected:forced-color-adjust-none"
          value="code"
        >
          <CodeBracketIcon aria-hidden="true" className="size-4" /> Code
        </Tab>
      </TabList>
      <TabPanel
        className="mt-3 grid min-h-28 place-items-center rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
        value="preview"
      >
        <kbd className="rounded-md border border-zinc-200 px-2 py-1 text-sm shadow-sm dark:border-zinc-700">
          ⌘ K
        </kbd>
      </TabPanel>
      <TabPanel
        className="mt-3 grid min-h-28 place-items-center rounded-xl border border-zinc-200 p-4 text-sm dark:border-zinc-800"
        value="code"
      >
        <code>{"<kbd>⌘ K</kbd>"}</code>
      </TabPanel>
    </Tabs>
  );
}
