import { DescriptionList, DescriptionGroup, DescriptionTerm, DescriptionValue } from "@comp0/react";
import { CalendarDaysIcon, CheckCircleIcon } from "@heroicons/react/16/solid";
import { Portraits } from "../portraits.js";

const guests = ["Maya", "Jon", "Priya"];

export function Example() {
  return (
    <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
          <CalendarDaysIcon aria-hidden="true" className="size-5" />
        </span>
        <div>
          <p className="font-semibold">Sunset harbour tour</p>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">Booking details</p>
        </div>
      </div>
      <DescriptionList className="divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800 [&>div]:grid [&>div]:grid-cols-1 [&>div]:gap-1 [&>div]:py-3 [&>div]:last:pb-0 sm:[&>div]:grid-cols-[35%_1fr] [&_dt]:text-zinc-600 dark:[&_dt]:text-zinc-400 [&_dd]:font-medium sm:[&_dd]:col-start-2">
        <DescriptionGroup>
          <DescriptionTerm>Status</DescriptionTerm>
          <DescriptionValue>
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-xs text-teal-800 dark:bg-teal-950 dark:text-teal-300">
              <CheckCircleIcon className="size-3.5" aria-hidden="true" />
              Confirmed
            </span>
          </DescriptionValue>
        </DescriptionGroup>
        <DescriptionGroup>
          <DescriptionTerm>Departure</DescriptionTerm>
          <DescriptionValue>
            <time dateTime="2027-06-18T19:30">18 June 2027, 19:30</time>
          </DescriptionValue>
          <DescriptionValue>Pier 2, Quay Street</DescriptionValue>
        </DescriptionGroup>
        <DescriptionGroup>
          <DescriptionTerm>Guests</DescriptionTerm>
          <DescriptionValue className="flex flex-wrap items-center gap-2">
            <Portraits names={guests} size={22} />
            {guests.join(", ")}
          </DescriptionValue>
        </DescriptionGroup>
        <DescriptionGroup>
          <DescriptionTerm>Reference</DescriptionTerm>
          <DescriptionValue>
            <code className="text-xs">HL-64821</code>
          </DescriptionValue>
        </DescriptionGroup>
      </DescriptionList>
    </div>
  );
}
