import { Message, MessageAuthor, MessageContent, MessageTime, Messages } from "@comp0/react";

export function Example() {
  return (
    <Messages
      aria-label="Conversation with the travel desk"
      className="flex w-full max-w-md flex-col gap-4"
    >
      <Message from="user" className="grid max-w-[85%] justify-items-end gap-1 self-end">
        <p className="flex items-baseline gap-2 px-1 text-xs text-zinc-600 dark:text-zinc-400">
          <MessageAuthor className="font-medium">You</MessageAuthor>
          <MessageTime dateTime="2026-10-09T10:00:00Z">10:00</MessageTime>
        </p>
        <MessageContent className="rounded-2xl rounded-tr-md bg-teal-700 px-4 py-2.5 text-base text-white sm:text-sm">
          Can I still make the 10:40 to Lisbon?
        </MessageContent>
      </Message>
      <Message
        from="assistant"
        className="grid max-w-[85%] grid-cols-[auto_1fr] justify-items-start gap-x-2.5 gap-y-1 self-start"
      >
        <span
          aria-hidden="true"
          className="row-span-2 mt-5 grid size-8 place-items-center rounded-full bg-teal-100 text-sm font-semibold text-teal-900 dark:bg-teal-900 dark:text-teal-100"
        >
          T
        </span>
        <p className="flex items-baseline gap-2 px-1 text-xs text-zinc-600 dark:text-zinc-400">
          <MessageAuthor className="font-medium">Travel desk</MessageAuthor>
          <MessageTime dateTime="2026-10-09T10:01:00Z">10:01</MessageTime>
        </p>
        <MessageContent className="rounded-2xl rounded-tl-md bg-zinc-100 px-4 py-2.5 text-base text-zinc-900 sm:text-sm dark:bg-zinc-800 dark:text-zinc-100">
          Yes. Boarding closes at 10:25, and security is quiet right now. Head for gate B12.
        </MessageContent>
      </Message>
    </Messages>
  );
}
