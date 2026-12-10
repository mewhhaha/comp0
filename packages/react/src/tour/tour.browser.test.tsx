import { act } from "react";
import { page } from "vitest/browser";
import { describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.js";
import { render } from "../../test/render.js";
import { Tour } from "./Tour.js";
import { TourContent } from "./TourContent.js";
import { TourTrigger } from "./TourTrigger.js";

describe("Tour browser behavior", () => {
  it("blocks pointer interaction with the application behind an open step", async () => {
    const activated = vi.fn();
    const { unmount } = render(
      <Tour steps={[{ target: "search", title: "Find anything" }]}>
        <TourTrigger>Start tour</TourTrigger>
        <button type="button" data-tour-target="search" style={{ width: 100, height: 40 }}>
          Search
        </button>
        <button type="button" onClick={activated} style={{ width: 100, height: 40 }}>
          Delete project
        </button>
        <TourContent aria-label="Product tour" style={{ width: 240 }}>
          {({ step }) => step.title}
        </TourContent>
      </Tour>,
    );
    const trigger = page.getByRole("button", { name: "Start tour" });
    const backgroundAction = page.getByRole("button", { name: "Delete project" });

    await act(async () => trigger.click());
    await expect.element(page.getByRole("dialog", { name: "Product tour" })).toBeInTheDocument();

    await act(async () => backgroundAction.click({ force: true }));
    expect(activated).not.toHaveBeenCalled();
    unmount();
  });

  it("ignores an earlier close event when the target has already returned", async () => {
    const changed = vi.fn();
    const steps = [{ target: "changing", title: "Current step" }];
    const example = (present: boolean) => (
      <Tour steps={steps} defaultValue={0} onChange={changed}>
        {present && <div data-tour-target="changing">Target</div>}
        <TourContent aria-label="Tour step">Current step</TourContent>
      </Tour>
    );
    const warning = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { rerender, unmount } = render(example(true));
    const element = document.querySelector<HTMLDialogElement>('dialog[aria-label="Tour step"]')!;
    expect(element.open).toBe(true);

    await act(async () => rerender(example(false)));
    expect(element.open).toBe(false);
    await act(async () => rerender(example(true)));
    expect(element.open).toBe(true);
    await expectNoAxeViolations(element, "tour step reopened after its target returned");
    // Model the browser delivering the previous close after the new opening.
    await act(async () => {
      element.dispatchEvent(new Event("close"));
    });
    expect(changed).not.toHaveBeenCalled();
    expect(element.open).toBe(true);
    expect(
      document.querySelector('[data-tour-target="changing"]')?.hasAttribute("data-tour-active"),
    ).toBe(true);
    unmount();
    warning.mockRestore();
  });
});
