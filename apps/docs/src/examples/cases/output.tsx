import { useState } from "react";
import { Label, Output, Slider } from "@comp0/react";

export function Example() {
  const [seats, setSeats] = useState(5);

  return (
    <form className="grid w-full max-w-sm gap-4 rounded-2xl border border-zinc-950/10 p-5 dark:border-white/15">
      <div className="flex items-end justify-between gap-4">
        <Label htmlFor="seats" className="text-sm text-zinc-600 dark:text-zinc-400">
          Team plan for{" "}
          <b className="block text-lg font-semibold text-zinc-950 dark:text-white">
            {seats === 1 ? "1 seat" : `${seats} seats`}
          </b>
        </Label>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          <Output
            htmlFor="seats"
            name="total"
            className="text-4xl font-semibold tracking-tight text-zinc-950 tabular-nums dark:text-white"
          >
            ${seats * 12}
          </Output>{" "}
          a month
        </p>
      </div>
      <Slider
        id="seats"
        name="seats"
        min={1}
        max={20}
        value={seats}
        onChange={setSeats}
        className="w-full accent-teal-700 dark:accent-teal-400"
      />
    </form>
  );
}
