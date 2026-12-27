import { component, p, prop } from "../define.js";

const code = `<ViewStack defaultValue={["settings"]}>
  <ViewStackView value="settings">
    <ViewStackTitle>Settings</ViewStackTitle>
    <ViewStackTrigger value="privacy">Privacy</ViewStackTrigger>
  </ViewStackView>
  <ViewStackView value="privacy">
    <ViewStackBack />
    <ViewStackTitle>Privacy</ViewStackTitle>
  </ViewStackView>
</ViewStack>;`;

export default component({
  slug: "view-stack",
  title: "View Stack",
  group: "navigation",
  summary: "Views that open on top of each other, so people can go deeper and come back.",
  analogy: "Like opening a folder inside a folder, with your finger kept on the one you came from.",
  whenToUse:
    "Use it for settings in a sidebar, nested mobile menus, and forms that branch. For a fixed order of steps use Steps.",
  steps: {
    main: "Start ViewStack with a path that holds the first view's value.",
    supporting:
      "Give each ViewStackView a value and a ViewStackTitle, and open it from a ViewStackTrigger with the same value.",
    behavior:
      "Add ViewStackBack to the deeper views; it names itself after the view it leads to. To make the browser's back button work, keep the path in the URL and pass it as value.",
    code,
  },
  imports: ["ViewStack", "ViewStackBack", "ViewStackTitle", "ViewStackTrigger", "ViewStackView"],
  snippet: code.replaceAll(/\n */g, "").replace(/;$/, ""),
  parts: [
    p("ViewStack", "root", "Holds the path of open views.", false, false, [
      prop(
        "value / defaultValue",
        "readonly string[]",
        "The open views, from the first one to the one on screen.",
      ),
      prop("onChange", "(value: string[]) => void", "Receives the next path."),
      prop(
        "as",
        "ElementType",
        "Renders a wrapper element; without it the root renders no DOM and DOM props are a type error.",
      ),
    ]),
    p("ViewStackView", "root", "One level. Only the last one in the path is shown.", true, false, [
      prop("value", "string", "Names this view in the path."),
      prop("aria-label", "string", "Names a view that has no ViewStackTitle."),
      prop("as", "ElementType", "Renders another element, such as a form or nav."),
    ]),
    p("ViewStackBack", "trigger", "Returns to the view underneath.", true, true, [
      prop(
        "getLabel",
        "(title: string | undefined) => string",
        'The accessible name, and the text without children. Defaults to the English "Back to {title}"; pass a translation.',
      ),
      prop("disabled", "boolean", "Keeps the button visible but not usable."),
      prop("as", "ElementType", "Renders another button component."),
    ]),
    p(
      "ViewStackTitle",
      "label",
      "The view's heading. It takes focus when the view opens.",
      true,
      true,
      [prop("as", "ElementType", "Sets the heading level that fits the page. Defaults to h2.")],
    ),
    p("ViewStackTrigger", "item", "Opens a view on top of the one it sits in.", true, false, [
      prop("value", "string", "The view to open. One that is already open is returned to."),
      prop("disabled", "boolean", "Keeps the item visible but not usable."),
      prop("as", "ElementType", "Renders a router link, which then changes the path itself."),
    ]),
  ],
  keyboard: [
    { keys: ["Tab"], action: "Moves through the view on screen, never the hidden ones." },
    { keys: ["Enter"], action: "Opens the focused item's view, or goes back." },
    { keys: ["Space"], action: "Opens the focused item's view, or goes back." },
  ],
  stateHooks: [
    { attribute: "[data-current]", on: "ViewStackView", meaning: "This view is on screen." },
    {
      attribute: "[data-direction]",
      on: "ViewStackView",
      meaning:
        'How the last move went: "forward" or "back". Absent until the first one, so nothing animates on load.',
    },
  ],
  form: "Hidden views stay mounted, so their fields keep their input and submit with the form around them. A browser cannot point at an invalid field in a hidden view, so check each view before leaving it.",
  accessibility: [
    "Opening a view moves focus to its title, so a screen reader reads where the user is. Going back returns focus to the item that led there.",
    "Focus moves only when it was in the view that left. A path that changes while someone works elsewhere on the page leaves them there.",
    "Give every view a ViewStackTitle, or an aria-label when it has no visible heading.",
    "An icon-only ViewStackBack is still named after the view it leads to. Visible text in it must appear in that name.",
    "To slide a view out, transition display with allow-discrete. The leaving view is inert at once, so nobody can reach it.",
    "Remove the slide under prefers-reduced-motion.",
    "Make each view its own scroll container, so it keeps its scroll position.",
  ],
  related: ["steps", "drawer", "navigation-menu", "breadcrumbs"],
  moreExamples: [
    {
      id: "branching-form",
      title: "A form that branches",
      description:
        "Each answer decides the next question. The form owns the path, and going back keeps every answer.",
    },
  ],
});
