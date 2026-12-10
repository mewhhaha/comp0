import { expect, it, vi } from "vitest";
import { setup } from "../../test/render.js";
import { PinInput } from "./PinInput.js";
import { PinInputField } from "./PinInputField.js";

it("skips individually disabled fields when typing, pasting, and moving back", async () => {
  const onComplete = vi.fn();
  const { user, getByRole, container } = setup(
    <PinInput aria-label="Verification code" name="otp" onComplete={onComplete}>
      <PinInputField aria-label="Digit 1" />
      <PinInputField aria-label="Digit 2" disabled />
      <PinInputField aria-label="Digit 3" />
    </PinInput>,
  );
  const first = getByRole("textbox", { name: "Digit 1" });
  const disabled = getByRole("textbox", { name: "Digit 2" });
  const last = getByRole("textbox", { name: "Digit 3" });

  await user.click(first);
  await user.keyboard("7");
  expect(document.activeElement).toBe(last);
  await user.keyboard("8");
  expect(disabled).toHaveProperty("value", "");
  expect(last).toHaveProperty("value", "8");
  expect(container.querySelector('input[name="otp"]')).toHaveProperty("value", "78");
  expect(onComplete).toHaveBeenCalledExactlyOnceWith("78");

  await user.keyboard("{Backspace}{Backspace}");
  expect(document.activeElement).toBe(first);
  await user.paste("56");
  expect(disabled).toHaveProperty("value", "");
  expect(last).toHaveProperty("value", "6");
  expect(onComplete).toHaveBeenLastCalledWith("56");
});
