import { component, p, prop } from "../define.js";

export default component({
  slug: "shortcut-recorder",
  title: "Shortcut Recorder",
  group: "fields",
  summary: "Sets a keyboard shortcut by pressing it, and warns when it is already in use.",
  analogy: "Like teaching a remote control a new button by pressing it once.",
  whenToUse:
    "Use it in settings where people choose their own shortcuts. To only show a shortcut use KeybindingHint.",
  steps: {
    main: "Put ShortcutRecorderTrigger in ShortcutRecorder and name it with a Label or aria-label.",
    supporting:
      "Show the keys with ShortcutRecorderValue, and add ShortcutRecorderStatus for the prompt and the warning.",
    behavior:
      "Pass the shortcuts in use as taken, and run the command where matchesShortcut says the keys match.",
    code: 'window.addEventListener("keydown", (event) => {\n  if (!matchesShortcut(event, shortcut)) return;\n  event.preventDefault();\n  openSearch();\n});',
  },
  imports: [
    "ShortcutRecorder",
    "ShortcutRecorderClear",
    "ShortcutRecorderStatus",
    "ShortcutRecorderTrigger",
    "ShortcutRecorderValue",
    "matchesShortcut",
  ],
  snippet:
    '<ShortcutRecorder defaultValue="Mod+K" taken={{ "Mod+P": "Print" }}><ShortcutRecorderTrigger aria-label="Search shortcut"><ShortcutRecorderValue>Not set</ShortcutRecorderValue></ShortcutRecorderTrigger><ShortcutRecorderClear>Clear</ShortcutRecorderClear><ShortcutRecorderStatus /></ShortcutRecorder>',
  parts: [
    p("ShortcutRecorder", "root", "Owns the shortcut and the recording.", true, false, [
      prop(
        "value / defaultValue",
        "string",
        'The shortcut, such as "Mod+Shift+K", or "" for none.',
      ),
      prop(
        "onChange",
        "(value: string) => void",
        "Receives the recorded shortcut. Mod is Command on Apple platforms and Control elsewhere.",
      ),
      prop(
        "taken",
        "Readonly<Record<string, string>>",
        "Shortcuts in use, each with the name of what it does. Leave out the one being edited.",
      ),
      prop("allowSingleKeys", "boolean", "Accepts a key with no modifier."),
      prop("name", "string", "Submits the shortcut with a form."),
      prop("disabled", "boolean", "Disables recording and clearing."),
      prop("as", "ElementType", "Renders another element in place of the div."),
    ]),
    p("ShortcutRecorderTrigger", "trigger", "Button that records the next shortcut."),
    p("ShortcutRecorderValue", "value", "The keys, or its children when there are none."),
    p(
      "ShortcutRecorderClear",
      "trigger",
      "Removes the shortcut; renders only with one.",
      true,
      true,
    ),
    p(
      "ShortcutRecorderStatus",
      "feedback",
      "Says that recording started and warns about a conflict.",
      true,
      true,
      [
        prop(
          "children",
          "(state: ShortcutRecorderState) => ReactNode",
          "Your own words for the value, recording and conflict. Defaults to English.",
        ),
      ],
    ),
  ],
  keyboard: [
    { keys: ["Enter"], action: "Starts recording." },
    { keys: ["Space"], action: "Starts recording." },
    { keys: ["Escape"], action: "Cancels and keeps the old shortcut.", scope: "While recording" },
    { keys: ["Tab"], action: "Cancels and moves on.", scope: "While recording" },
  ],
  stateHooks: [
    {
      attribute: "[data-recording]",
      on: "ShortcutRecorder, ShortcutRecorderTrigger, ShortcutRecorderStatus",
      meaning: "The next keys pressed become the shortcut.",
    },
    {
      attribute: "[data-conflict]",
      on: "ShortcutRecorder, ShortcutRecorderStatus",
      meaning: "Something else already uses the shortcut.",
    },
    {
      attribute: "[data-placeholder]",
      on: "ShortcutRecorderValue",
      meaning: "There is no shortcut, so the children show.",
    },
  ],
  form: "With a name, the shortcut submits as text and follows a form reset.",
  accessibility: [
    "Tab always leaves the recorder, so it never traps the keyboard, and Tab alone cannot be recorded.",
    "Keys need Control, Alt or Command unless you set allowSingleKeys. Single keys fire during dictation, so WCAG 2.1.4 asks for a way to turn them off.",
    "Recorded keys never reach the shortcuts your page already listens for.",
    "A conflict is announced and described on the button, but it does not block the change. Decide in onChange if it should.",
    "Browsers keep some shortcuts, such as Control+W, for themselves. Those cannot be recorded.",
  ],
  related: ["keybinding-hint", "text-field", "menu"],
});
