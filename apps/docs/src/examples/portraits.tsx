import { Avatar, AvatarFallback, AvatarImage } from "@comp0/react";
import { UserIcon } from "@heroicons/react/16/solid";

// The surrounding text or marker names the people. Repeated replies get one portrait per author.
export function Portraits({
  names,
  size = 24,
  label,
}: {
  names: readonly string[];
  size?: number;
  label?: string;
}) {
  const people = [...new Set(names)];
  return (
    <span
      className="isolate inline-flex shrink-0 items-center align-middle"
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      aria-label={label}
    >
      {people.map((name, index) => (
        <Avatar
          key={name}
          className="grid shrink-0 place-items-center overflow-hidden rounded-full bg-zinc-200 text-zinc-600 shadow-sm ring-2 ring-white dark:bg-zinc-700 dark:text-zinc-300 dark:ring-zinc-900"
          style={{
            width: size,
            height: size,
            marginInlineStart: index ? -size * 0.32 : 0,
            zIndex: people.length - index,
          }}
        >
          <AvatarImage
            alt=""
            draggable={false}
            src={`/avatars/${name.split(" ")[0]!.toLowerCase()}.webp`}
            className="size-full object-cover"
          />
          <AvatarFallback>
            <UserIcon className="size-4" />
          </AvatarFallback>
        </Avatar>
      ))}
    </span>
  );
}
