import { Avatar, AvatarFallback, AvatarImage } from "@comp0/react";

const people = ["Maya", "Jon", "Priya", "Diego"];

export function Example() {
  return (
    <div className="flex isolate -space-x-3">
      {people.map((name, index) => (
        <Avatar
          key={name}
          style={{ zIndex: people.length - index }}
          className="grid size-12 place-items-center overflow-hidden rounded-full bg-zinc-200 text-sm font-medium shadow-sm ring-[3px] ring-white dark:bg-zinc-800 dark:ring-zinc-950"
        >
          <AvatarImage
            src={`/avatars/${name.toLowerCase()}.webp`}
            alt={name}
            className="size-full object-cover"
          />
          <AvatarFallback>
            <span className="sr-only">{name}</span>
            <span aria-hidden="true">{name[0]}</span>
          </AvatarFallback>
        </Avatar>
      ))}
    </div>
  );
}
