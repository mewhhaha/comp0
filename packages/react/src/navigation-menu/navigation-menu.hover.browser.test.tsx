import { act } from "react";
import { expect, it, vi } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { expectNoAxeViolations } from "../../test/axe.js";
import { render } from "../../test/render.js";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuPanel,
  NavigationMenuTrigger,
} from "../index.js";

it("keeps focused panel content visible during hover on a sibling trigger", async () => {
  const { container, unmount } = render(
    <NavigationMenu aria-label="Main">
      <NavigationMenuList>
        <NavigationMenuItem value="products">
          <NavigationMenuTrigger data-products="">Products</NavigationMenuTrigger>
          <NavigationMenuPanel>
            <NavigationMenuLink href="#details">Product details</NavigationMenuLink>
            <input aria-label="Filter products" />
          </NavigationMenuPanel>
        </NavigationMenuItem>
        <NavigationMenuItem value="pricing">
          <NavigationMenuTrigger data-pricing="">Pricing</NavigationMenuTrigger>
          <NavigationMenuPanel>
            <NavigationMenuLink href="#plans">Plans</NavigationMenuLink>
          </NavigationMenuPanel>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>,
  );
  const products = page.getByRole("button", { name: "Products" });
  const pricing = page.getByRole("button", { name: "Pricing" });
  const details = page.getByRole("link", { name: "Product details" });
  act(() => (products.element() as HTMLElement).focus());
  await act(async () => userEvent.keyboard("{Enter}{ArrowDown}"));
  await expect.element(details).toHaveFocus();
  await expectNoAxeViolations(container, "focused navigation panel");

  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  try {
    await commands.pointerSequence([{ type: "move", selector: "[data-pricing]" }]);
    // Focus can change after the timer starts, including to a non-menu control.
    const filter = page.getByRole("textbox", { name: "Filter products" });
    act(() => (filter.element() as HTMLElement).focus());
    await vi.advanceTimersByTimeAsync(200);
    await expect.element(filter).toHaveFocus();
    await expect.element(products).toHaveAttribute("aria-expanded", "true");
    await expect.element(pricing).toHaveAttribute("aria-expanded", "false");

    await commands.pointerSequence([{ type: "move", selector: "[data-products]" }]);
    act(() => (products.element() as HTMLElement).focus());
    await expect.element(products).toHaveFocus();
    await commands.pointerSequence([{ type: "move", selector: "[data-pricing]" }]);
    await vi.advanceTimersByTimeAsync(200);
    await expect.element(pricing).toHaveAttribute("aria-expanded", "true");
  } finally {
    vi.useRealTimers();
    unmount();
  }
});
