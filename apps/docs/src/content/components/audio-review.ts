import { component } from "../define.js";
import button from "./button.js";
import radio from "./radio.js";
import slider from "./slider.js";
import status from "./status.js";

const snippet =
  '<div>\n  <RadioGroup value={track} onChange={selectTrack}>\n    <legend>Choose a track</legend>\n    <Radio value="tidepool">Tidepool</Radio>\n    <Radio value="lanterns">Lanterns</Radio>\n  </RadioGroup>\n  <audio ref={player} src={source} onTimeUpdate={syncPosition} />\n  <Button onClick={togglePlayback}>{playing ? "Pause" : "Play"}</Button>\n  <Slider aria-label="Seek" value={position} max={duration} onChange={seek} />\n  <Status>{announcement}</Status>\n</div>;';

export default component({
  slug: "audio-review",
  title: "Audio Review",
  group: "navigation",
  summary: "Compare three mixes, seek through a waveform and leave notes at precise moments.",
  analogy: "A listening session where each note takes you back to the sound it describes.",
  whenToUse:
    "Use this example when a team needs to review music, podcast edits or voice recordings.",
  steps: {
    main: "Choose one recording with RadioGroup. Keep a native audio element for playback and use its metadata to set the duration.",
    supporting:
      "Connect Slider to the current time in seconds. Update the played bars on timeupdate and set currentTime when someone seeks.",
    behavior:
      "Capture the time on the first keystroke. Keep drafts and notes with the recording they belong to, and make each timestamp a button that seeks back.",
    code: snippet,
  },
  imports: ["RadioGroup", "Radio", "Button", "Slider", "Status"],
  snippet,
  parts: [
    ...radio.parts.map((part) => {
      if (part.name === "RadioGroup")
        return {
          ...part,
          kind: "region" as const,
          description: "The track choices, grouped under one legend.",
        };
      return part;
    }),
    ...button.parts.map((part) => ({
      ...part,
      kind: "trigger" as const,
      description: "Play, pause or jump to a note.",
    })),
    ...slider.parts,
    ...status.parts,
  ],
  keyboard: [
    {
      keys: ["ArrowLeft", "ArrowRight"],
      action:
        "Choose the previous or next track in the radio group. On the waveform, seek one second.",
    },
    { keys: ["Home", "End"], action: "Seek to the start or end of the selected recording." },
    {
      keys: ["Enter", "Space"],
      action: "Activate playback or jump to a note on a focused button.",
    },
    { keys: ["Enter"], action: "Save a note from the text field." },
  ],
  stateHooks: [...radio.stateHooks, ...slider.stateHooks],
  form: "The example saves notes and drafts in page memory. Submit the recording ID, time in seconds and text to your own service to persist them.",
  accessibility: [
    "Label the track choices and expose elapsed time and duration in seconds on the slider.",
    "Describe instrumental clips in text. Include a transcript for spoken content.",
    "Announce a saved note once. Let the listener check the current time without announcing each playback update.",
  ],
  related: ["slider", "radio", "video-review", "image-review"],
});
