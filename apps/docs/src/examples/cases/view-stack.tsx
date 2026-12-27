import {
  ViewStack,
  ViewStackBack,
  ViewStackTitle,
  ViewStackTrigger,
  ViewStackView,
} from "@comp0/react";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/16/solid";
import type { ReactNode } from "react";

type LevelProps = { value: string; title: string; children: ReactNode };

function Level({ value, title, children }: LevelProps) {
  return (
    <ViewStackView
      value={value}
      className="col-start-1 row-start-1 overflow-y-auto bg-white p-3 transition-[translate,display] duration-250 ease-out transition-discrete not-data-current:data-[direction=back]:translate-x-full not-data-current:data-[direction=forward]:-translate-x-full motion-reduce:transition-none dark:bg-zinc-900 starting:data-[direction=back]:-translate-x-full starting:data-[direction=forward]:translate-x-full"
    >
      <div className="flex min-h-11 items-center gap-1">
        <ViewStackBack className="grid size-11 place-items-center rounded-lg text-zinc-600 outline-zinc-500 hover:bg-zinc-100 focus-visible:outline-2 sm:size-9 dark:text-zinc-300 dark:outline-zinc-300 dark:hover:bg-zinc-800">
          <ChevronLeftIcon className="size-4" aria-hidden="true" />
        </ViewStackBack>
        <ViewStackTitle
          as="h3"
          className="rounded-sm px-2 font-semibold text-zinc-950 outline-offset-2 outline-zinc-500 focus-visible:outline-2 dark:text-white dark:outline-zinc-300"
        >
          {title}
        </ViewStackTitle>
      </div>
      <div className="mt-1 grid gap-1">{children}</div>
    </ViewStackView>
  );
}

function Item({ value, children }: { value: string; children: ReactNode }) {
  return (
    <ViewStackTrigger
      value={value}
      className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-2 text-left text-zinc-700 outline-zinc-500 hover:bg-zinc-100 focus-visible:outline-2 sm:min-h-9 dark:text-zinc-200 dark:outline-zinc-300 dark:hover:bg-zinc-800"
    >
      {children}
      <ChevronRightIcon className="size-4 shrink-0 text-zinc-500" aria-hidden="true" />
    </ViewStackTrigger>
  );
}

function Option({ children }: { children: ReactNode }) {
  return (
    <label className="flex min-h-11 items-center justify-between gap-3 px-2 text-zinc-700 sm:min-h-9 dark:text-zinc-200">
      {children}
      <input type="checkbox" defaultChecked className="size-4 accent-zinc-700" />
    </label>
  );
}

export function Example() {
  return (
    <ViewStack
      as="aside"
      aria-label="Settings"
      defaultValue={["settings"]}
      className="grid h-72 w-full max-w-72 overflow-hidden rounded-xl border border-zinc-950/10 text-base sm:text-sm dark:border-white/10"
    >
      <Level value="settings" title="Settings">
        <Item value="account">Account</Item>
        <Item value="alerts">Alerts</Item>
        <Item value="privacy">Privacy</Item>
      </Level>
      <Level value="account" title="Account">
        <label className="grid gap-1 px-2 text-zinc-700 dark:text-zinc-200">
          Display name
          <input
            defaultValue="Ada"
            className="min-h-11 rounded-lg border border-zinc-500 bg-white px-3 text-zinc-950 outline-zinc-500 focus-visible:outline-2 sm:min-h-9 dark:bg-zinc-950 dark:text-white dark:outline-zinc-300"
          />
        </label>
      </Level>
      <Level value="alerts" title="Alerts">
        <Option>Mentions</Option>
        <Option>Weekly digest</Option>
      </Level>
      <Level value="privacy" title="Privacy">
        <Item value="blocked">Blocked people</Item>
        <Option>Show when I am online</Option>
      </Level>
      <Level value="blocked" title="Blocked people">
        <p className="px-2 text-zinc-600 dark:text-zinc-300">You have not blocked anyone.</p>
      </Level>
    </ViewStack>
  );
}
