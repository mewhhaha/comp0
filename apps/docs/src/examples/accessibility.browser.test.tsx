import { act } from "react";
import { userEvent } from "vitest/browser";
import { expect, vi } from "vitest";
import { audit, focused, keys, references, scenario } from "./accessibility-harness.js";

scenario(
  "WCAG 1.3.1, 2.5.3",
  "text-field",
  "the visible label focuses the field and the hint describes it",
  async ({ getByRole, getByText, user }) => {
    const field = getByRole("textbox", {
      name: "Email",
      description: "We only use this for receipts.",
    });
    await user.click(getByText("Email"));
    focused(field);
    await user.type(field, "ada@example.org");
    focused(getByRole("textbox", { name: "Email" }));
  },
);

scenario(
  "WCAG 2.4.1, 2.4.3",
  "skip-link",
  "skip repeated navigation and continue from main",
  async ({ getByRole }) => {
    const skip = getByRole("link", { name: "Skip to main content" });
    await keys("{Tab}");
    focused(skip);
    expect(skip.getBoundingClientRect().width).toBeGreaterThan(1);
    await keys("{Enter}");
    focused(getByRole("main"));
    await keys("{Tab}");
    focused(getByRole("button", { name: "After example" }));
  },
);

scenario(
  "WCAG 2.1.1, 2.1.2",
  "select",
  "escape without committing and tab away",
  async ({ getByRole }) => {
    await keys("{Tab}", "{Enter}", "{ArrowDown}");
    getByRole("option", { name: "Medium", selected: true });
    await audit();
    await keys("{Escape}");
    const trigger = getByRole("button", { name: /^Size/, expanded: false });
    focused(trigger);
    expect(trigger.textContent).toBe("Medium");
    await keys("{Tab}");
    focused(getByRole("button", { name: "After example" }));
  },
);

scenario(
  "WCAG 2.2.2",
  "carousel",
  "a pointer press on Pause stays effective after leaving",
  async ({ getByRole }) => {
    await act(async () => userEvent.click(getByRole("button", { name: "Pause carousel" })));
    await act(async () => userEvent.hover(getByRole("button", { name: "After example" })));
    getByRole("button", { name: "Play carousel" });
    expect(
      getByRole("group", { name: "Featured recipes" })
        .querySelector("[aria-live]")
        ?.getAttribute("aria-live"),
    ).toBe("polite");
  },
);

scenario(
  "WCAG 2.5.7",
  "grid-list.transfer-list",
  "move a row by clicking without dragging",
  async ({ getByRole, user }) => {
    const source = getByRole("grid", { name: "Available" });
    const destination = getByRole("grid", { name: "Chosen" });
    const move = getByRole("button", { name: "Move Vue to chosen" });
    expect(source.contains(move)).toBe(true);
    await user.click(move);
    expect(destination.contains(getByRole("button", { name: "Move Vue to available" }))).toBe(true);
  },
);

scenario(
  "WCAG 3.3.1, 3.3.3",
  "error-summary",
  "follow the error to the field, correct and resubmit",
  async ({ getByRole, queryByRole, user }) => {
    await keys("{Tab}", "{Enter}");
    focused(getByRole("alert", { name: "There is a problem" }));
    await audit();
    await keys("{Tab}", "{Enter}");
    const field = getByRole("textbox", {
      name: "Email address",
      description: "Enter a valid email address",
    });
    focused(field);
    expect(field.getAttribute("aria-invalid")).toBe("true");
    await user.type(field, "ada@example.org");
    await keys("{Enter}");
    expect(queryByRole("alert")).toBeNull();
    expect(field.getAttribute("aria-invalid")).not.toBe("true");
    expect(field.hasAttribute("aria-describedby")).toBe(false);
  },
);

scenario(
  "WCAG 4.1.2",
  "progress-bar",
  "only determinate progress has a current value",
  async ({ getByRole, getByText }) => {
    const upload = getByRole("progressbar", {
      name: "Uploading photos",
      value: { min: 0, now: 0.4, max: 1 },
    });
    references(upload, "aria-labelledby", getByText("Uploading photos"));
    await keys("{Tab}", "{Enter}");
    expect(Number(upload.getAttribute("aria-valuenow"))).toBeCloseTo(0.6);
    expect(
      getByRole("progressbar", { name: "Preparing download" }).hasAttribute("aria-valuenow"),
    ).toBe(false);
  },
);

scenario(
  "WCAG 4.1.3",
  "status",
  "update an existing live region without moving focus",
  async ({ getByRole }) => {
    const status = getByRole("status");
    expect(status.textContent).toBe("");
    await keys("{Tab}", "{Enter}");
    expect(getByRole("status")).toBe(status);
    expect(status.textContent).toBe("Draft saved.");
    focused(getByRole("button", { name: "Save draft" }));
  },
);

scenario(
  "WCAG 4.1.3",
  "busy-region",
  "announce completion after the stream settles",
  async ({ container, getByRole }) => {
    const status = getByRole("status");
    const button = getByRole("button", { name: "Write again" });
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      await keys("{Tab}", "{Enter}");
      const busy = container.querySelector('[aria-busy="true"]');
      expect(busy).not.toBeNull();
      for (let line = 1; line <= 3; line++) {
        expect(status.textContent).toBe("");
        act(() => {
          vi.runOnlyPendingTimers();
        });
        expect(busy?.querySelectorAll("li:not([aria-hidden])")).toHaveLength(line);
        focused(button);
      }
      expect(status.textContent).toBe("Release notes ready.");
      expect(busy?.getAttribute("aria-busy")).not.toBe("true");
    } finally {
      vi.useRealTimers();
    }
  },
);

scenario(
  "WCAG 1.3.1, 2.4.3",
  "input-group",
  "units name the amount and clearing a reference returns focus to the input",
  async ({ getByRole, getByText, user }) => {
    await keys("{Tab}");
    const amount = getByRole("textbox", { name: "Amount in US dollars" });
    focused(amount);
    await user.click(getByText("USD"));
    focused(amount);
    await keys("{Tab}");
    const reference = getByRole("textbox", { name: "Invoice reference" });
    focused(reference);
    await keys("{Tab}");
    focused(getByRole("button", { name: "Clear invoice reference" }));
    await keys("{Enter}");
    focused(reference);
    expect((reference as HTMLInputElement).value).toBe("");
    await keys("{Tab}");
    focused(getByRole("button", { name: "After example" }));
  },
);

scenario(
  "WCAG 2.1.1, 2.4.3",
  "table",
  "favorite and edit a person by keyboard and keep the changes after sorting",
  async ({ getByRole, getAllByRole }) => {
    await keys("{Tab}", "{ArrowDown}", "{End}", "{ArrowRight}");
    const favorite = getByRole("button", { name: "Favorite Ada Lovelace" });
    focused(favorite);
    await keys(" ", "{ArrowRight}");
    const edit = getByRole("button", { name: "Edit Ada Lovelace" });
    focused(edit);
    await keys("{Enter}");
    getByRole("dialog", { name: "Edit Ada Lovelace" });
    focused(getByRole("textbox", { name: "Role" }));
    await audit();
    await keys("{Tab}", "{Control>}a{/Control}", "Paris", "{Enter}");
    focused(edit);
    await keys("{Control>}{Home}{/Control}", "{ArrowRight}", "{Enter}");
    expect(getAllByRole("rowheader").at(-1)?.textContent).toBe("Ada Lovelace");
    const row = getByRole("row", { name: /Ada Lovelace.*Paris/ });
    expect(
      row.contains(getByRole("button", { name: "Favorite Ada Lovelace", pressed: true })),
    ).toBe(true);
  },
);

scenario(
  "WCAG 2.1.1, 2.4.3",
  "map-chart",
  "Tab leaves a highlighted region and reaches the data table disclosure in one step",
  async ({ getByRole, getByText }) => {
    await keys("{Tab}");
    focused(getByRole("img", { name: /Alabama/ }));
    await audit();
    await keys("{Tab}");
    focused(getByText("Electoral votes by state", { selector: "summary" }));
  },
);
