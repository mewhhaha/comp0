import { act, type ReactElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent, type Locator } from "vitest/browser";
import { expectNoAxeViolations } from "../axe.js";
import { cleanupRoots, render } from "../render.js";

/**
 * One ARIA Authoring Practices Guide pattern as executable requirements. Each check is named
 * after what the APG asks for, and starts from a fresh render with focus on the page body.
 */
export type Pattern<Subject, Name extends string = string> = {
  title: string;
  /** The pattern's path under https://www.w3.org/WAI/ARIA/apg/patterns/. */
  path: string;
  checks: Record<Name, (subject: Subject) => Promise<void> | void>;
};

/**
 * Why a component does not meet a requirement. The check still runs and has to fail, so an
 * exception that stopped being true fails the suite until it is removed.
 */
export type Exception = { kind: "deliberate" | "gap"; reason: string };

/** The component differs on purpose, including an APG-optional behavior it leaves out. */
export function deliberate(reason: string): Exception {
  return { kind: "deliberate", reason };
}

/** The component should meet the requirement and does not yet. */
export function gap(reason: string): Exception {
  return { kind: "gap", reason };
}

/** Focusable elements around the component, for checks about entering and leaving it. */
export const before = page.getByRole("button", { name: "Before component" });
export const after = page.getByRole("button", { name: "After component" });

/**
 * Runs every requirement of `pattern` against `ui`. `subject` holds the locators the pattern's
 * checks need; they are lazy, so they can name elements that only exist once a surface opens.
 */
export function describeApg<Subject, Name extends string>(
  component: string,
  pattern: Pattern<Subject, Name>,
  {
    ui,
    subject,
    exceptions = {},
  }: {
    ui: ReactElement;
    subject: NoInfer<Subject>;
    exceptions?: { [Key in NoInfer<Name>]?: Exception };
  },
) {
  describe(`APG ${pattern.title}: ${component}`, () => {
    afterEach(cleanupRoots);

    for (const name of Object.keys(pattern.checks) as Name[]) {
      const exception: Exception | undefined = exceptions[name];
      const title = exception ? `${name} (${exception.kind}: ${exception.reason})` : name;

      // Assertions retry until the test times out, so a check that has to fail gets less time.
      const timeout = exception ? { timeout: 3000 } : {};

      it(title, timeout, async () => {
        render(
          <>
            <button type="button">Before component</button>
            {ui}
            <button type="button">After component</button>
          </>,
        );
        const check = async () => pattern.checks[name](subject);

        if (exception) {
          await expect(
            check(),
            "now meets the requirement: remove its exception",
          ).rejects.toThrow();
          return;
        }
        await check();
        await expectNoAxeViolations(document.body, `${component}: ${name}`);
      });
    }
  });
}

export async function press(keys: string) {
  await userEvent.keyboard(keys);
}

export function focus(locator: Locator) {
  act(() => (locator.element() as HTMLElement).focus());
}

/** Moves focus into the component the way a keyboard user does, from the element before it. */
export async function tabInto() {
  focus(before);
  await userEvent.tab();
}

/** Moves focus into the component backwards, from the element after it. */
export async function shiftTabInto() {
  focus(after);
  await userEvent.tab({ shift: true });
}

export async function expectFocus(locator: Locator) {
  await expect.element(locator).toHaveFocus();
}

/** Tabs forward from the start of the page until `locator` has focus. */
export async function tabTo(locator: Locator) {
  focus(before);
  for (let presses = 0; presses < 20; presses += 1) {
    await userEvent.tab();
    if (document.activeElement === locator.query()) return;
  }
  throw new Error("Tab never reached the element");
}

export async function expectAttribute(locator: Locator, name: string, value: string) {
  await expect.element(locator).toHaveAttribute(name, value);
}

/** Presses `keys` and returns how many clicks `locator` received: how a control is activated. */
export async function clicksFrom(locator: Locator, keys: string) {
  const element = locator.element();
  let clicks = 0;
  const count = () => {
    clicks += 1;
  };
  element.addEventListener("click", count);
  await press(keys);
  element.removeEventListener("click", count);
  return clicks;
}

/** The elements an ID-reference attribute such as `aria-controls` points at. */
export function referenced(element: Element, attribute: string) {
  const ids = element.getAttribute(attribute)?.split(/\s+/).filter(Boolean) ?? [];
  return ids.map((id) => document.getElementById(id));
}

/** The computed accessible name is not empty. */
export async function expectNamed(locator: Locator) {
  await expect.element(locator).toHaveAccessibleName(/\S/);
}

/** Tab reaches exactly one element of `items`, and the next Tab leaves all of them. */
export async function expectOneTabStop(items: Locator[]) {
  const focused = () => items.filter((item) => item.query()?.contains(document.activeElement));
  await tabInto();
  await expect.poll(() => focused().length).toBe(1);
  await userEvent.tab();
  await expect.poll(() => focused().length).toBe(0);
}

/** The item a composite marks as current: the focused one, or its `aria-activedescendant`. */
export function activeItem() {
  const focused = document.activeElement;
  return focused && (referenced(focused, "aria-activedescendant")[0] ?? focused);
}

export async function expectActive(locator: Locator) {
  await expect.poll(activeItem).toBe(locator.element());
}

/** A numeric control's value, native or ARIA. */
export function numericValue(locator: Locator) {
  const element = locator.element();
  const current = element.getAttribute("aria-valuenow");
  return current === null ? (element as HTMLInputElement).valueAsNumber : Number(current);
}

export async function expectValue(locator: Locator, value: number) {
  await expect.poll(() => numericValue(locator)).toBe(value);
}

/** A checkable control's state, native or ARIA: "true", "false", or "mixed". */
export function checkedState(locator: Locator) {
  const element = locator.element();
  if (!(element instanceof HTMLInputElement)) return element.getAttribute("aria-checked");
  return element.indeterminate ? "mixed" : String(element.checked);
}

export async function expectChecked(locator: Locator, state: "true" | "false" | "mixed") {
  await expect.poll(() => checkedState(locator)).toBe(state);
}

export async function expectGone(locator: Locator) {
  await expect.poll(() => locator.query()).toBeNull();
}
