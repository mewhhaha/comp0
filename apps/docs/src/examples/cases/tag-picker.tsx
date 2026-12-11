import {
  Button,
  Label,
  ListBox,
  Tag,
  TagList,
  TagPicker,
  TagPickerInput,
  TagPickerOption,
  TextField,
} from "@comp0/react";
import { XMarkIcon } from "@heroicons/react/16/solid";

const frameworks = ["React", "Vue", "Svelte", "Solid"];

function contains(textValue: string, inputValue: string) {
  return textValue.toLocaleLowerCase().includes(inputValue.trim().toLocaleLowerCase());
}

export function Example() {
  return (
    <TagPicker
      name="framework"
      defaultValue={["React"]}
      filter={contains}
      className="grid w-full max-w-xs gap-3"
    >
      {({ remove, value }) => (
        <>
          <TagList aria-label="Selected frameworks" className="flex flex-wrap gap-2 empty:hidden">
            {value.map((framework) => (
              <Tag
                key={framework}
                value={framework}
                className="rounded-full bg-teal-100 text-teal-950 outline-teal-600 focus-visible:outline-2 dark:bg-teal-950 dark:text-teal-50 dark:outline-teal-400 [&>[role=gridcell]]:flex [&>[role=gridcell]]:items-center [&>[role=gridcell]]:gap-1.5 [&>[role=gridcell]]:px-3 [&>[role=gridcell]]:py-1.5"
              >
                <span className="text-base sm:text-sm">{framework}</span>
                <Button
                  aria-label={`Remove ${framework}`}
                  className="rounded-full p-0.5 text-teal-800 hover:bg-teal-200 dark:text-teal-100 dark:hover:bg-teal-900"
                  onClick={() => remove(framework)}
                >
                  <XMarkIcon className="size-3.5" aria-hidden="true" />
                </Button>
              </Tag>
            ))}
          </TagList>
          <TextField as="div" className="flex flex-col gap-1.5">
            <Label className="text-base font-medium text-zinc-900 sm:text-sm dark:text-zinc-100">
              Add a framework
            </Label>
            <TagPickerInput
              autoComplete="off"
              placeholder="Find a framework"
              className="w-full rounded border border-zinc-950/10 bg-white px-3 py-2.5 text-base text-zinc-950 outline-teal-600 focus-visible:outline-2 sm:py-2 sm:text-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-50 dark:outline-teal-400"
            />
          </TextField>
          <ListBox
            aria-label="Frameworks"
            className="rounded border border-zinc-950/10 bg-white p-1 empty:hidden dark:border-white/10 dark:bg-zinc-900"
          >
            {frameworks.map((framework) => (
              <TagPickerOption
                key={framework}
                value={framework}
                className="cursor-pointer rounded px-3 py-2.5 text-base text-zinc-800 outline-teal-600 focus-visible:outline-2 data-active:bg-teal-100 data-active:text-teal-950 sm:py-2 sm:text-sm dark:text-zinc-100 dark:outline-teal-400 dark:data-active:bg-teal-950 dark:data-active:text-teal-50"
              >
                {framework}
              </TagPickerOption>
            ))}
          </ListBox>
        </>
      )}
    </TagPicker>
  );
}
