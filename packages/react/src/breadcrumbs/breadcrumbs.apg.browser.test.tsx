import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { breadcrumb } from "../../test/apg/patterns/breadcrumb.js";
import { link } from "../../test/apg/patterns/link.js";
import { BreadcrumbLink, Breadcrumbs } from "../index.js";

const ui = (
  <Breadcrumbs>
    <ol>
      <li>
        <BreadcrumbLink href="#home">Home</BreadcrumbLink>
      </li>
      <li>
        <BreadcrumbLink href="#docs">Docs</BreadcrumbLink>
      </li>
      <li>
        <BreadcrumbLink href="#button" current>
          Button
        </BreadcrumbLink>
      </li>
    </ol>
  </Breadcrumbs>
);

describeApg("Breadcrumbs", breadcrumb, {
  ui,
  subject: {
    navigation: page.getByRole("navigation", { name: "Breadcrumbs" }),
    current: page.getByRole("link", { name: "Button" }),
  },
});

describeApg("BreadcrumbLink", link, {
  ui,
  subject: { link: page.getByRole("link", { name: "Docs" }) },
});
