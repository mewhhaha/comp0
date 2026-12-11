import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { autoRotatingCarousel, carousel } from "../../test/apg/patterns/carousel.js";
import {
  Carousel,
  CarouselAutoplayToggle,
  CarouselNext,
  CarouselPrevious,
  CarouselSlide,
  CarouselViewport,
} from "../index.js";

const live = page.getByTestId("slides");

describeApg("Carousel", carousel, {
  ui: (
    <Carousel aria-label="Featured recipes" loop>
      <CarouselPrevious />
      <CarouselNext />
      <CarouselViewport data-testid="slides">
        <CarouselSlide>Roasted tomato soup</CarouselSlide>
        <CarouselSlide>Charred corn salad</CarouselSlide>
        <CarouselSlide>Smoky bean stew</CarouselSlide>
      </CarouselViewport>
    </Carousel>
  ),
  subject: {
    carousel: page.getByRole("group", { name: "Featured recipes" }),
    slide: page.getByRole("group", { name: "1 of 3" }),
    next: page.getByRole("button", { name: "Next slide" }),
    previous: page.getByRole("button", { name: "Previous slide" }),
    live,
  },
});

describeApg("Auto-rotating Carousel", autoRotatingCarousel, {
  ui: (
    <Carousel aria-label="Featured recipes" loop autoplay={60000}>
      <CarouselAutoplayToggle />
      <CarouselPrevious />
      <CarouselNext />
      <CarouselViewport data-testid="slides">
        <CarouselSlide>Roasted tomato soup</CarouselSlide>
        <CarouselSlide>Charred corn salad</CarouselSlide>
        <CarouselSlide>Smoky bean stew</CarouselSlide>
      </CarouselViewport>
    </Carousel>
  ),
  subject: {
    rotation: page.getByRole("button", { name: /^(Pause|Play) carousel$/ }),
    live,
  },
});
