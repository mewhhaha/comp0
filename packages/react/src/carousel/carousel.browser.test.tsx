import { act } from "react";
import { page, userEvent } from "vitest/browser";
import { afterEach, describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.js";
import { cleanupRoots, render } from "../../test/render.js";
import { Carousel } from "./Carousel.js";
import { CarouselAutoplayToggle } from "./CarouselAutoplayToggle.js";
import { CarouselNext } from "./CarouselNext.js";
import { CarouselPrevious } from "./CarouselPrevious.js";
import { CarouselSlide } from "./CarouselSlide.js";
import { CarouselViewport } from "./CarouselViewport.js";

afterEach(() => cleanupRoots());

describe("Carousel browser accessibility", () => {
  it("hands focus to the opposite control when a navigation button becomes disabled", async () => {
    const carousel = (value?: number) => (
      <>
        <button type="button">Outside</button>
        <Carousel aria-label="Finite carousel" value={value}>
          <CarouselPrevious />
          <CarouselNext />
          <CarouselViewport>
            <CarouselSlide>One</CarouselSlide>
            <CarouselSlide>Two</CarouselSlide>
          </CarouselViewport>
        </Carousel>
      </>
    );
    const { container, rerender } = render(carousel());
    const next = page.getByRole("button", { name: "Next slide" });
    const previous = page.getByRole("button", { name: "Previous slide" });
    const outside = page.getByRole("button", { name: "Outside" });

    await act(async () => (next.element() as HTMLElement).focus());
    await userEvent.keyboard("{Enter}");
    await expect.element(next).toBeDisabled();
    await expect.element(previous).toHaveFocus();
    await expectNoAxeViolations(container);

    await userEvent.keyboard("{Enter}");
    await expect.element(previous).toBeDisabled();
    await expect.element(next).toHaveFocus();
    await expectNoAxeViolations(container);

    await act(async () => (outside.element() as HTMLElement).focus());
    rerender(carousel(1));
    await expect.element(next).toBeDisabled();
    await expect.element(outside).toHaveFocus();
  });

  it("falls back to another control when no navigation button is left enabled", async () => {
    const { container } = render(
      <Carousel aria-label="Single control carousel">
        <CarouselNext />
        <button type="button">Details</button>
        <CarouselViewport>
          <CarouselSlide>One</CarouselSlide>
          <CarouselSlide>Two</CarouselSlide>
        </CarouselViewport>
      </Carousel>,
    );
    const next = page.getByRole("button", { name: "Next slide" });

    await act(async () => (next.element() as HTMLElement).focus());
    await userEvent.keyboard("{Enter}");
    await expect.element(next).toBeDisabled();
    await expect.element(page.getByRole("button", { name: "Details" })).toHaveFocus();
    await expectNoAxeViolations(container);
  });

  it("has no axe violations while autoplay is rotating onto a later slide", async () => {
    const { container } = render(
      <Carousel aria-label="Featured recipes" autoplay={150}>
        <CarouselAutoplayToggle />
        <CarouselPrevious />
        <CarouselNext />
        <CarouselViewport>
          <CarouselSlide>Soup</CarouselSlide>
          <CarouselSlide>Salad</CarouselSlide>
          <CarouselSlide>Stew</CarouselSlide>
        </CarouselViewport>
      </Carousel>,
    );
    const viewport = container.querySelector("[aria-live]")!;
    expect(viewport.getAttribute("aria-live")).toBe("off");
    await expect
      .poll(() => container.querySelector("[data-current]")?.textContent, { timeout: 3000 })
      .not.toBe("Soup");
    await expectNoAxeViolations(container, "rotating carousel");
  });
});
