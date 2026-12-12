import { component, p, prop } from "../define.js";

const snippet =
  "<DescriptionList>\n  <DescriptionGroup>\n    <DescriptionTerm>Departure</DescriptionTerm>\n    <DescriptionValue>19:30</DescriptionValue>\n    <DescriptionValue>Pier 2</DescriptionValue>\n  </DescriptionGroup>\n</DescriptionList>;";

export default component({
  slug: "description-list",
  title: "Description List",
  group: "navigation",
  summary: "Pair terms with one or more values using a native HTML description list.",
  analogy: "A booking receipt pairs each detail with its label.",
  whenToUse:
    "Use it for properties of one record, metadata or a glossary. Use Table for comparing records across columns.",
  steps: {
    main: "Start with DescriptionList. Keep its contents in the order you want people to read them.",
    supporting:
      "Put each DescriptionTerm before its DescriptionValue. Consecutive terms can share a value, and consecutive values can describe one term.",
    behavior:
      "Wrap each set of terms and values in DescriptionGroup for row styling. If you group one set, group every set in the list.",
    code: snippet,
  },
  imports: ["DescriptionList", "DescriptionGroup", "DescriptionTerm", "DescriptionValue"],
  snippet,
  parts: [
    p("DescriptionList", "root", "The native dl containing the associations.", true, false, [
      prop("as", "ElementType", "Defaults to dl."),
    ]),
    p("DescriptionGroup", "item", "A div around one set of terms and values.", true, true, [
      prop("as", "ElementType", "Defaults to div."),
    ]),
    p("DescriptionTerm", "label", "A dt for the name being described.", true, false, [
      prop("as", "ElementType", "Defaults to dt."),
    ]),
    p("DescriptionValue", "value", "A dd containing the corresponding detail.", true, false, [
      prop("as", "ElementType", "Defaults to dd."),
    ]),
  ],
  keyboard: [],
  stateHooks: [],
  form: "The list displays information. Only form controls inside a value submit data.",
  accessibility: [
    "Keep the dl, dt and dd semantics when composing parts. Maintain the term before its values when the layout stacks on small screens.",
    "The list introduces no tab stops. Links, buttons and other interactive content inside a value keep their own keyboard behavior.",
    "Include visible text for meaningful icons and status colors.",
  ],
  related: ["table", "preview", "map"],
});
