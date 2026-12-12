import { expect, test } from "@playwright/test";
import { visitExample, wcagAxeFindings } from "./wcag.js";

test("play, step and return to the exact pose and camera of a note", async ({ page }) => {
  const viewer = await visitExample(page, "animation-viewer");
  const frame = viewer.getByRole("slider", { name: "Animation frame" });
  const button = (name: string) => viewer.getByRole("button", { name, exact: true });
  const clip = viewer.getByRole("combobox", { name: "Clip" });
  const camera = viewer.getByRole("figure", { name: "Animation camera" });
  const draft = viewer.getByRole("textbox", { name: "Frame note" });
  // Compare rendered frames within this session, independent of engine rasterization.
  const pixels = () =>
    camera.locator("canvas").evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());

  await expect(frame).toHaveValue("0");
  const opening = await pixels();
  await button("Play animation").press("Enter");
  await expect(frame).not.toHaveValue("0");
  await button("Pause animation").press("Enter");
  expect((await pixels()) === opening).toBe(false);

  await clip.selectOption("roll");
  await expect(frame).toHaveAttribute("aria-valuetext", "Frame 1 of 144");
  await button("Next frame").click();
  await expect(frame).toHaveValue("1");
  await button("Previous frame").click();
  await expect(frame).toHaveValue("0");
  await viewer.getByRole("button", { name: /Priya · Frame 24/ }).click();
  await expect(frame).toHaveValue("23");
  await camera.press("ArrowRight");
  const saved = await pixels();
  await draft.fill("Hold the inverted pose");
  await frame.press("ArrowRight");
  await expect(frame).toHaveValue("24");
  expect((await pixels()) === saved).toBe(false);
  await camera.press("Home");
  await button("Add at frame 24").click();
  await expect(viewer.getByRole("status")).toHaveText("Note saved at frame 24.");
  const note = viewer.getByRole("button", { name: /Hold the inverted pose/ });
  await clip.selectOption("circuit");
  await expect(note).toHaveCount(0);
  await clip.selectOption("roll");
  await note.press("Enter");
  await expect(frame).toHaveValue("23");
  expect((await pixels()) === saved).toBe(true);
  expect(await wcagAxeFindings(page, viewer)).toEqual([]);
});

test("looping wraps and single playback stops on the final frame", async ({ page }) => {
  const viewer = await visitExample(page, "animation-viewer");
  const frame = viewer.getByRole("slider");
  const play = viewer.getByRole("button", { name: "Play animation" });
  const loop = viewer.getByRole("button", { name: "Loop" });
  await viewer.getByRole("combobox", { name: "Playback speed" }).selectOption("0.5");
  await expect(loop).toHaveAttribute("aria-pressed", "true");
  await frame.press("End");
  await frame.press("ArrowLeft");
  await play.click();
  await expect.poll(async () => Number(await frame.inputValue())).toBeLessThan(100);
  await frame.press("Home");
  await expect(play).toBeVisible();
  await loop.click();
  await frame.press("End");
  await frame.press("ArrowLeft");
  await play.click();
  await expect(frame).toHaveValue("191");
  await expect(play).toBeVisible();
  await play.click();
  await expect.poll(async () => Number(await frame.inputValue())).toBeLessThan(100);
});
