import { expect } from "vitest";
import { type Locator } from "vitest/browser";
import {
  after,
  before,
  expectAttribute,
  expectFocus,
  expectNamed,
  focus,
  press,
  type Pattern,
} from "../harness.js";

type FeedSubject = { feed: Locator; articles: Locator[] };

export const feed = {
  title: "Feed",
  path: "feed",
  checks: {
    "is a named feed of named articles": async ({ feed, articles }) => {
      await expect.element(feed).toHaveRole("feed");
      await expectNamed(feed);
      for (const article of articles) {
        await expect.element(article).toHaveRole("article");
        await expectNamed(article);
      }
    },
    "each article gives its position and the size of the feed": async ({ articles }) => {
      for (const [index, article] of articles.entries()) {
        await expectAttribute(article, "aria-posinset", String(index + 1));
        await expect
          .element(article)
          .toHaveAttribute("aria-setsize", expect.stringMatching(/^-?\d+$/));
      }
    },
    "Page Down and Page Up move between articles": async ({ articles }) => {
      focus(articles[0]!);
      await press("{PageDown}");
      await expectFocus(articles[1]!);
      await press("{PageUp}");
      await expectFocus(articles[0]!);
    },
    "Control+End moves after the feed": async ({ articles }) => {
      focus(articles[0]!);
      await press("{Control>}{End}{/Control}");
      await expectFocus(after);
    },
    "Control+Home moves before the feed": async ({ articles }) => {
      focus(articles.at(-1)!);
      await press("{Control>}{Home}{/Control}");
      await expectFocus(before);
    },
  },
} satisfies Pattern<FeedSubject>;
