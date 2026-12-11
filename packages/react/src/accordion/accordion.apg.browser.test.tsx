import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { accordion } from "../../test/apg/patterns/accordion.js";
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "../index.js";

const names = ["Account", "Billing", "Security"];

const subject = {
  headers: names.map((name) => page.getByRole("button", { name })),
  panel: page.getByRole("region", { name: "Account" }),
};

function Items() {
  return names.map((name) => (
    <AccordionItem key={name} value={name}>
      <AccordionHeader>
        <AccordionTrigger>{name}</AccordionTrigger>
      </AccordionHeader>
      <AccordionPanel>{name} settings</AccordionPanel>
    </AccordionItem>
  ));
}

describeApg("Accordion", accordion, {
  ui: (
    <Accordion>
      <Items />
    </Accordion>
  ),
  subject,
});

describeApg("Multiple Accordion", accordion, {
  ui: (
    <Accordion type="multiple">
      <Items />
    </Accordion>
  ),
  subject,
});
