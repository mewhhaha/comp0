import { act } from "react";
import { expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { expectNoAxeViolations } from "../../../../packages/react/test/axe.js";
import { cleanupRoots, setup } from "../../../../packages/react/test/render.js";
import { getExample } from "./registry.js";

// Playwright delivers trusted keys so native controls, modal focus and the
// browser's tab order participate. Flush React before sending the next key.
export async function keys(...sequence: string[]) {
  for (const key of sequence) await act(async () => userEvent.keyboard(key));
}

export function focused(element: HTMLElement) {
  expect(document.activeElement).toBe(element);
}

export function references(from: HTMLElement, attribute: string, to: HTMLElement) {
  const ids = from.getAttribute(attribute)?.split(/\s+/) ?? [];
  expect(ids, attribute).toContain(to.id);
  expect(document.getElementById(to.id)).toBe(to);
}

export async function audit() {
  // Native dialogs and portalled popovers can be outside the React root.
  await expectNoAxeViolations(document.body);
}

type Scenario = (view: ReturnType<typeof setup>) => Promise<void> | void;

export function scenario(reference: string, slug: string, behavior: string, run: Scenario) {
  it(`${reference} · ${slug} · ${behavior}`, async () => {
    const Example = await getExample(slug);
    if (!Example) throw new Error(`Missing example: ${slug}`);
    const view = setup(
      <>
        <button type="button">Before example</button>
        <Example />
        <button type="button">After example</button>
      </>,
    );
    try {
      act(() => view.getByRole("button", { name: "Before example" }).focus());
      await run(view);
      await audit();
    } finally {
      cleanupRoots();
    }
  });
}
