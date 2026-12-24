import { component, p, prop } from "../define.js";

export default component({
  slug: "table-of-contents",
  title: "Table of Contents",
  group: "navigation",
  summary: "Links to the sections of a page that mark the one being read.",
  analogy: "Like a finger that slides down the index while you turn the pages.",
  whenToUse:
    "Use it beside a long article or settings page. For sections shown one at a time use Tabs.",
  steps: {
    main: "Give each section an id, then render one TableOfContentsLink per section.",
    supporting:
      "Put the links in an ordered list, and nest a list for the headings inside a section.",
    behavior:
      "Style data-current. Under a sticky header, set scroll-padding-top on the page; the links and the mark both follow it.",
    code: '<TableOfContents>\n  <ol>\n    <li>\n      <TableOfContentsLink value="install">Install</TableOfContentsLink>\n    </li>\n    <li>\n      <TableOfContentsLink value="use">Use</TableOfContentsLink>\n    </li>\n  </ol>\n</TableOfContents>;',
  },
  imports: ["TableOfContents", "TableOfContentsLink"],
  snippet:
    '<TableOfContents><ol><li><TableOfContentsLink value="install">Install</TableOfContentsLink></li><li><TableOfContentsLink value="use">Use</TableOfContentsLink></li></ol></TableOfContents>',
  parts: [
    p("TableOfContents", "root", "Navigation landmark that follows the scroll.", true, false, [
      prop(
        "value / defaultValue",
        "string",
        'Id of the section being read, or "" above the first.',
      ),
      prop("onChange", "(value: string) => void", "Receives the id of the section reached."),
      prop(
        "viewport",
        "RefObject<HTMLElement | null>",
        "The element that scrolls. Defaults to the page.",
      ),
      prop("aria-label", "string", 'Defaults to the English "On this page"; pass a translation.'),
      prop("as", "ElementType", "Renders another element in place of the nav."),
    ]),
    p("TableOfContentsLink", "item", "Link to one section.", true, false, [
      prop("value", "string", "The section's id. It is also the default href."),
      prop("as", "ElementType", "Renders a router link, which then needs its own destination."),
    ]),
  ],
  keyboard: [
    { keys: ["Tab"], action: "Moves through the links." },
    { keys: ["Enter"], action: "Goes to the section." },
  ],
  stateHooks: [
    {
      attribute: "[data-current]",
      on: "TableOfContentsLink",
      meaning: "The reader is in this section.",
    },
  ],
  form: "TableOfContents creates no form values.",
  accessibility: [
    'The section being read has aria-current="location". The change is not announced, because it follows the reader\'s own scrolling.',
    "Scrolling never moves focus. Following a link uses the browser's own jump, which does.",
    "A followed link stays marked until the reader scrolls, even when its section is too short to reach the top.",
    "Show the current link with more than color, such as weight or a bar.",
    "Keep the links in the same order as the sections.",
  ],
  related: ["skip-link", "breadcrumbs", "tabs", "navigation-menu"],
});
