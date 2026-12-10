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

it("submits only displayed digits while retaining a caller-controlled code", () => {
  const demo = (disabled: boolean) => (
    <PinInput aria-label="Verification code" name="otp" value="123">
      <PinInputField aria-label="Digit 1" />
      <PinInputField aria-label="Digit 2" disabled={disabled} />
      <PinInputField aria-label="Digit 3" />
    </PinInput>
  );
  const { getByRole, container, rerender } = setup(demo(true));
  const second = getByRole("textbox", { name: "Digit 2" });
  const last = getByRole("textbox", { name: "Digit 3" });
  const value = container.querySelector('input[name="otp"]');
  expect(second).toHaveProperty("value", "");
  expect(last).toHaveProperty("value", "2");
  expect(value).toHaveProperty("value", "12");

  rerender(demo(false));
  expect(second).toHaveProperty("value", "2");
  expect(last).toHaveProperty("value", "3");
  expect(value).toHaveProperty("value", "123");
});

it("does not bring back a hidden digit when clearing after a field becomes disabled", async () => {
  const demo = (disabled: boolean) => (
    <PinInput aria-label="Verification code" name="otp">
      <PinInputField aria-label="Digit 1" />
      <PinInputField aria-label="Digit 2" disabled={disabled} />
      <PinInputField aria-label="Digit 3" />
    </PinInput>
  );
  const { user, getByRole, container, rerender } = setup(demo(false));
  await user.click(getByRole("textbox", { name: "Digit 1" }));
  await user.keyboard("123");

  rerender(demo(true));
  const last = getByRole("textbox", { name: "Digit 3" });
  const value = container.querySelector('input[name="otp"]');
  expect(last).toHaveProperty("value", "2");
  expect(value).toHaveProperty("value", "12");

  await user.click(last);
  await user.keyboard("{Backspace}");
  expect(last).toHaveProperty("value", "");
  expect(value).toHaveProperty("value", "1");
});
