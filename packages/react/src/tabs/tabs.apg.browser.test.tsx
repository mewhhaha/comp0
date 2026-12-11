import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { tabs } from "../../test/apg/patterns/tabs.js";
import { Tab, TabList, TabPanel, Tabs } from "../index.js";

const subject = {
  list: page.getByRole("tablist"),
  tabs: ["Overview", "Members", "Billing"].map((name) => page.getByRole("tab", { name })),
};

function Fixture({ orientation }: { orientation: "horizontal" | "vertical" }) {
  return (
    <Tabs defaultValue="overview">
      <TabList aria-label="Project" orientation={orientation}>
        <Tab value="overview">Overview</Tab>
        <Tab value="members">Members</Tab>
        <Tab value="billing">Billing</Tab>
      </TabList>
      <TabPanel value="overview">Project overview</TabPanel>
      <TabPanel value="members">Project members</TabPanel>
      <TabPanel value="billing">Project billing</TabPanel>
    </Tabs>
  );
}

describeApg("Tabs", tabs, { ui: <Fixture orientation="horizontal" />, subject });

describeApg("Vertical Tabs", tabs, {
  ui: <Fixture orientation="vertical" />,
  subject: { ...subject, vertical: true },
});
