import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { expectNoAxeViolations } from "../../test/axe.js";
import { cleanupRoots, render } from "../../test/render.js";
import { Steps } from "./Steps.js";
import { StepsItem } from "./StepsItem.js";
import { StepsList } from "./StepsList.js";
import { StepsPanel } from "./StepsPanel.js";
import { StepsTrigger } from "./StepsTrigger.js";

afterEach(() => cleanupRoots());

const checkout = (names: string[]) => (
  <Steps defaultValue="payment">
    <StepsList aria-label="Checkout">
      {names.map((name) => (
        <StepsItem key={name} value={name}>
          <StepsTrigger>{name}</StepsTrigger>
        </StepsItem>
      ))}
    </StepsList>
    {names.map((name) => (
      <StepsPanel key={name} value={name} aria-label={name}>
        {name} form
      </StepsPanel>
    ))}
  </Steps>
);

const items = (container: Element) =>
  [...container.querySelectorAll("li")].map(
    (item) =>
      `${item.textContent}:${item.getAttribute("data-step")}${item.hasAttribute("data-completed") ? "+" : ""}`,
  );

describe("Steps in a browser", () => {
  it("numbers steps by document order after a keyed reorder, with no axe violations", async () => {
    const { container, rerender } = render(checkout(["shipping", "payment", "review"]));
    expect(items(container)).toEqual(["shipping:1+", "payment:2", "review:3"]);
    await expectNoAxeViolations(container, "steps with a completed step");

    rerender(checkout(["review", "payment", "shipping"]));
    expect(items(container)).toEqual(["review:1+", "payment:2", "shipping:3"]);
  });

  it("moves focus to the next panel when the button that advanced sits in the hidden one", async () => {
    function Signup() {
      const [step, setStep] = useState("account");
      return (
        <Steps value={step} onChange={setStep}>
          <StepsList aria-label="Signup">
            <StepsItem value="account">Account</StepsItem>
            <StepsItem value="profile">Profile</StepsItem>
          </StepsList>
          <StepsPanel value="account">
            <button type="button" onClick={() => setStep("profile")}>
              Continue
            </button>
          </StepsPanel>
          <StepsPanel value="profile">
            <button type="button" onClick={() => setStep("account")}>
              Back
            </button>
          </StepsPanel>
        </Steps>
      );
    }
    render(<Signup />);
    const panel = (name: string) => page.getByRole("region", { name });

    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect.element(panel("Profile")).toHaveFocus();
    // The next Tab goes on inside the panel instead of starting over at the top of the page.
    await userEvent.tab();
    await expect.element(page.getByRole("button", { name: "Back" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect.element(panel("Account")).toHaveFocus();
  });

  it("leaves focus on a trigger or button outside the panels", async () => {
    const { container } = render(checkout(["shipping", "payment", "review"]));

    await userEvent.click(page.getByRole("button", { name: "review" }));

    await expect.element(page.getByRole("region", { name: "review" })).toBeVisible();
    expect(document.activeElement).toBe(container.querySelectorAll("button")[2]);
  });
});
