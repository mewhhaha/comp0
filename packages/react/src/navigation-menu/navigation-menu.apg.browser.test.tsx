import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { disclosure } from "../../test/apg/patterns/disclosure.js";
import { landmarks } from "../../test/apg/patterns/landmarks.js";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuPanel,
  NavigationMenuTrigger,
} from "../index.js";

const ui = (
  <NavigationMenu aria-label="Main">
    <NavigationMenuList>
      <NavigationMenuItem value="products">
        <NavigationMenuTrigger>Products</NavigationMenuTrigger>
        <NavigationMenuPanel>
          <NavigationMenuLink href="#analytics">Analytics</NavigationMenuLink>
          <NavigationMenuLink href="#dashboards">Dashboards</NavigationMenuLink>
        </NavigationMenuPanel>
      </NavigationMenuItem>
      <NavigationMenuItem value="pricing">
        <NavigationMenuLink href="#pricing">Pricing</NavigationMenuLink>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
);

describeApg("NavigationMenu", landmarks, {
  ui,
  subject: { landmark: page.getByRole("navigation", { name: "Main" }), role: "navigation" },
});

describeApg("NavigationMenu", disclosure, {
  ui,
  subject: {
    button: page.getByRole("button", { name: "Products" }),
    content: page.getByRole("link", { name: "Analytics" }),
  },
});
