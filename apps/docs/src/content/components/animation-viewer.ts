import { component } from "../define.js";
import button from "./button.js";
import slider from "./slider.js";
import status from "./status.js";
import toggle from "./toggle-button.js";

const snippet =
  '<div>\n  <canvas ref={canvas} aria-label="Biplane circling the island" />\n  <Slider\n    aria-label="Animation frame"\n    min={0}\n    max={count - 1}\n    value={frame}\n    onChange={seek}\n    aria-valuetext={`Frame ${frame + 1} of ${count}`}\n  />\n  <Button onClick={togglePlayback}>{playing ? "Pause" : "Play"}</Button>\n  <ToggleButton selected={loop} onChange={setLoop}>\n    Loop\n  </ToggleButton>\n  <Status>{message}</Status>\n</div>;';

export default component({
  slug: "animation-viewer",
  title: "Animation Viewer",
  group: "navigation",
  summary: "Play a 3D flight, inspect it frame by frame and save notes from any camera angle.",
  analogy: "A frame-by-frame player with a camera you can move around the action.",
  whenToUse:
    "Use this example to review motion, timing or collisions. For feedback on a stationary object, use 3D Model Review.",
  steps: {
    main: "Start paused. Give each clip a frame rate and frame count, and use an integer Slider to select the pose to draw.",
    supporting:
      "Keep camera angles separate from playback time. Derive the frame from elapsed time so a slow display can skip frames without slowing the flight.",
    behavior:
      "Pause while seeking or stepping. Save the clip, frame and camera when a reviewer starts typing, then restore them together from the note.",
    code: snippet,
  },
  imports: ["Slider", "Button", "ToggleButton", "Status"],
  snippet,
  parts: [
    ...slider.parts,
    ...button.parts.map((part) => ({
      ...part,
      kind: "trigger" as const,
      description: "Play, pause, step one frame or change the camera.",
    })),
    ...toggle.parts
      .filter((part) => part.name === "ToggleButton")
      .map((part) => ({
        ...part,
        kind: "trigger" as const,
        description: "Repeat the clip when it reaches the end.",
      })),
    ...status.parts,
  ],
  keyboard: [
    {
      keys: ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"],
      action: "On the camera, orbit or tilt the scene. On the timeline, pause and move one frame.",
    },
    {
      keys: ["Home", "End"],
      action: "On the timeline, jump to the first or last frame. Home resets the focused camera.",
    },
    {
      keys: ["Enter", "Space"],
      action: "Activate the focused button, including playback, looping and saved notes.",
    },
    { keys: ["Enter"], action: "Save a note from the text field." },
  ],
  form: "Notes and unfinished drafts stay with their clip until you leave the page. Store the clip ID, frame index, camera and note text in your application to keep them.",
  stateHooks: [
    ...slider.stateHooks,
    ...toggle.stateHooks.filter((hook) => hook.on === "ToggleButton"),
  ],
  accessibility: [
    "Wait for an explicit play action. Give reviewers controls for pausing, slowing down and stepping through the motion.",
    "Describe the scene and provide buttons for all camera moves that would otherwise require dragging.",
    "Report the frame number on the slider. Announce new notes without sending every frame to a live region.",
  ],
  related: ["model-review", "video-review", "slider", "audio-review"],
});
