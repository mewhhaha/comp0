import { expect, test } from "@playwright/test";
import { visitExample, wcagAxeFindings } from "./wcag.js";

test("review real tracks, pin a note and return to it by keyboard", async ({ page }) => {
  const review = await visitExample(page, "audio-review");
  const player = review.locator("audio");
  const seek = review.getByRole("slider");
  const draft = review.getByRole("textbox", { name: "Review note" });
  const time = () => player.evaluate((audio: HTMLAudioElement) => audio.currentTime);

  for (const name of ["Tidepool", "Afterhours", "Lanterns"]) {
    const radio = review.getByRole("radio", { name });
    await review.getByRole("radiogroup", { name: "Choose a track" }).getByText(name).click();
    await expect(radio).toBeChecked();
    await expect(seek).toHaveAccessibleName(`Seek in ${name}`);
    await expect(seek).toBeEnabled();
    await expect(seek).toHaveValue("0");
    await expect(player).toHaveJSProperty("paused", true);
    // WebKit can leave the default track disabled until captions are requested.
    await player.evaluate((audio: HTMLAudioElement) => {
      const captions = audio.textTracks[0];
      if (captions?.mode === "disabled") captions.mode = "hidden";
    });
    await expect
      .poll(() => player.evaluate((audio: HTMLAudioElement) => audio.textTracks[0]?.cues?.length))
      .toBeGreaterThan(0);
    const notes = review.getByRole("list", { name: `Notes on ${name}` });
    await expect(notes.getByRole("listitem")).toHaveCount(2);
    await expect(notes).not.toContainText("Keep the plucked rhythm");
    await review.getByRole("button", { name: `Play ${name}` }).click();
    await expect.poll(time).toBeGreaterThan(0);
    if (name !== "Tidepool") continue;

    await review.getByRole("button", { name: "Pause Tidepool" }).click();
    await expect(player).toHaveJSProperty("paused", true);
    await seek.press("Home");
    await seek.press("ArrowRight");
    await seek.press("ArrowRight");
    await expect(seek).toHaveAttribute("aria-valuetext", "2 of 20 seconds");
    await draft.fill("Keep the plucked rhythm");
    await seek.press("Home");
    await review.getByRole("button", { name: "Add at 0:02" }).click();
    await expect(review.getByRole("status")).toContainText("Note added at 0:02 on Tidepool");
    await expect(draft).toHaveValue("");
    await expect(draft).toBeFocused();
  }
  await review.getByRole("radio", { name: "Tidepool" }).press("Space");
  await expect(review.getByRole("radio", { name: "Tidepool" })).toBeChecked();
  await expect(review.getByRole("list", { name: "Notes on Tidepool" })).toContainText(
    "Keep the plucked rhythm",
  );
  const jump = review.getByRole("button", { name: "Jump to 0:02" });
  await expect(jump).toBeEnabled();
  await jump.press("Enter");
  await expect.poll(time).toBeCloseTo(2);
  await expect(seek).toHaveValue("2");
  expect(await wcagAxeFindings(page, review)).toEqual([]);
});
