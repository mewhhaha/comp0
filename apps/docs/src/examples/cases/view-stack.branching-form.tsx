import { useState, type ReactNode } from "react";
import {
  Button,
  Radio,
  RadioGroup,
  ViewStack,
  ViewStackBack,
  ViewStackTitle,
  ViewStackView,
} from "@comp0/react";

const questions = {
  problem: { title: "What went wrong?", answers: { late: "It is late", broken: "It is broken" } },
  late: { title: "How late is it?", answers: { days: "A few days", weeks: "Over a week" } },
  broken: { title: "What do you want?", answers: { refund: "My money back", swap: "A new one" } },
};
type Question = keyof typeof questions;
type View = Question | "done";

const isQuestion = (value: string): value is Question => value in questions;

function QuestionView({ name, onAnswer }: { name: Question; onAnswer: (answer: string) => void }) {
  const { title, answers } = questions[name];
  const [answer, setAnswer] = useState("");
  return (
    <ViewStackView
      as="form"
      value={name}
      onSubmit={(event) => {
        event.preventDefault();
        onAnswer(answer);
      }}
    >
      <Heading>{title}</Heading>
      <RadioGroup aria-label={title} required value={answer} onChange={setAnswer} name={name}>
        {Object.entries(answers).map(([value, label]) => (
          <Radio
            key={value}
            value={value}
            className="group flex min-h-11 cursor-pointer items-center gap-2.5 text-zinc-700 dark:text-zinc-200"
          >
            <span className="grid size-5 shrink-0 place-items-center rounded-full border border-zinc-500 bg-white ring-2 ring-transparent group-data-checked:border-zinc-900 group-data-focus-visible:ring-zinc-900 dark:bg-zinc-900 dark:group-data-checked:border-zinc-100 dark:group-data-focus-visible:ring-zinc-100">
              <span className="size-2.5 rounded-full bg-zinc-900 opacity-0 group-data-checked:opacity-100 dark:bg-zinc-100" />
            </span>
            {label}
          </Radio>
        ))}
      </RadioGroup>
      <Button
        type="submit"
        className="mt-3 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white outline-offset-2 outline-zinc-500 hover:bg-zinc-800 focus-visible:outline-2 dark:bg-zinc-50 dark:text-zinc-900 dark:outline-zinc-300"
      >
        Continue
      </Button>
    </ViewStackView>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return (
    <>
      <ViewStackBack className="min-h-11 text-sm text-zinc-600 underline underline-offset-4 outline-zinc-500 focus-visible:outline-2 dark:text-zinc-300 dark:outline-zinc-300" />
      <ViewStackTitle
        as="h3"
        className="mb-2 font-semibold text-zinc-950 outline-offset-4 outline-zinc-500 focus-visible:outline-2 dark:text-white dark:outline-zinc-300"
      >
        {children}
      </ViewStackTitle>
    </>
  );
}

export function Example() {
  const [path, setPath] = useState<View[]>(["problem"]);
  return (
    <ViewStack as="div" value={path} onChange={setPath} className="w-full max-w-sm">
      {(Object.keys(questions) as Question[]).map((name) => (
        <QuestionView
          key={name}
          name={name}
          onAnswer={(answer) => setPath([...path, isQuestion(answer) ? answer : "done"])}
        />
      ))}
      <ViewStackView value="done">
        <Heading>Thank you</Heading>
        <p className="text-zinc-600 dark:text-zinc-300">We will write to you within a day.</p>
      </ViewStackView>
    </ViewStack>
  );
}
