import {
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/16/solid";
import {
  Pagination,
  PaginationEllipsis,
  PaginationFirst,
  PaginationItem,
  PaginationLast,
  PaginationList,
  PaginationNext,
  PaginationPage,
  PaginationPrevious,
} from "@comp0/react";

export function Example() {
  return (
    <Pagination defaultValue={6} totalPages={20}>
      {({ pages }) => (
        <PaginationList className="flex flex-wrap justify-center items-center sm:gap-1">
          <PaginationItem>
            <PaginationFirst className="rounded-md grid h-9 w-6 min-[375px]:w-7 sm:w-9 place-items-center text-sm hover:bg-zinc-100 disabled:opacity-40 dark:hover:bg-zinc-800">
              <span className="sr-only">First</span>
              <ChevronDoubleLeftIcon aria-hidden="true" className="size-4" />
            </PaginationFirst>
          </PaginationItem>
          <PaginationItem>
            <PaginationPrevious className="rounded-md grid h-9 w-6 min-[375px]:w-7 sm:w-9 place-items-center text-sm hover:bg-zinc-100 disabled:opacity-40 dark:hover:bg-zinc-800">
              <span className="sr-only">Previous</span>
              <ChevronLeftIcon aria-hidden="true" className="size-4" />
            </PaginationPrevious>
          </PaginationItem>
          {pages.map((entry) => (
            <PaginationItem key={entry}>
              {typeof entry === "number" && (
                <PaginationPage
                  value={entry}
                  className="h-9 w-6 min-[375px]:w-7 sm:w-9 rounded-md text-sm hover:bg-zinc-100 data-current:bg-zinc-900 data-current:text-white dark:hover:bg-zinc-800 dark:data-current:bg-zinc-100 dark:data-current:text-zinc-950 forced-colors:data-current:bg-[Highlight] forced-colors:data-current:text-[HighlightText] forced-colors:data-current:forced-color-adjust-none"
                >
                  {entry}
                </PaginationPage>
              )}
              {typeof entry !== "number" && (
                <PaginationEllipsis className="grid h-9 w-4 min-[375px]:w-7 sm:w-9 place-items-center text-zinc-500 dark:text-zinc-400" />
              )}
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationNext className="rounded-md grid h-9 w-6 min-[375px]:w-7 sm:w-9 place-items-center text-sm hover:bg-zinc-100 disabled:opacity-40 dark:hover:bg-zinc-800">
              <span className="sr-only">Next</span>
              <ChevronRightIcon aria-hidden="true" className="size-4" />
            </PaginationNext>
          </PaginationItem>
          <PaginationItem>
            <PaginationLast className="rounded-md grid h-9 w-6 min-[375px]:w-7 sm:w-9 place-items-center text-sm hover:bg-zinc-100 disabled:opacity-40 dark:hover:bg-zinc-800">
              <span className="sr-only">Last</span>
              <ChevronDoubleRightIcon aria-hidden="true" className="size-4" />
            </PaginationLast>
          </PaginationItem>
        </PaginationList>
      )}
    </Pagination>
  );
}
