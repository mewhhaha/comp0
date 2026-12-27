import { virtual } from "@guidepup/virtual-screen-reader";
import { afterEach, describe, expect, it } from "vitest";
import { setup } from "../../test/render.js";
import { ViewStack } from "./ViewStack.js";
import { ViewStackBack } from "./ViewStackBack.js";
import { ViewStackTitle } from "./ViewStackTitle.js";
import { ViewStackTrigger } from "./ViewStackTrigger.js";
import { ViewStackView } from "./ViewStackView.js";

describe("ViewStack in a screen reader", () => {
  afterEach(() => virtual.stop());

  it("reads the new view's title, then the item it came from, and never a hidden view", async () => {
    const { container, user, getByRole } = setup(
      <ViewStack defaultValue={["settings"]}>
        <ViewStackView value="settings">
          <ViewStackTitle>Settings</ViewStackTitle>
          <ViewStackTrigger value="privacy">Privacy options</ViewStackTrigger>
        </ViewStackView>
        <ViewStackView value="privacy">
          <ViewStackBack />
          <ViewStackTitle>Privacy</ViewStackTitle>
        </ViewStackView>
      </ViewStack>,
    );
    await virtual.start({ container });
    await user.click(getByRole("button", { name: "Privacy options" }));
    await expect.poll(() => virtual.lastSpokenPhrase()).toBe("heading, Privacy, level 2");

    await virtual.clearSpokenPhraseLog();
    await user.click(getByRole("button", { name: "Back to Settings" }));
    await expect.poll(() => virtual.lastSpokenPhrase()).toBe("button, Privacy options");
    expect((await virtual.spokenPhraseLog()).join("\n")).not.toContain("Back to");
  });
});
