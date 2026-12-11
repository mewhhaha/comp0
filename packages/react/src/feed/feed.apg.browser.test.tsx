import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { feed } from "../../test/apg/patterns/feed.js";
import { Feed, FeedArticle } from "../index.js";

const titles = ["Roasted tomato soup", "Charred corn salad", "Smoky bean stew"];

describeApg("Feed", feed, {
  ui: (
    <Feed aria-label="Recipe stories">
      {titles.map((title) => (
        <FeedArticle key={title} aria-label={title}>
          <h3>{title}</h3>
        </FeedArticle>
      ))}
    </Feed>
  ),
  subject: {
    feed: page.getByRole("feed", { name: "Recipe stories" }),
    articles: titles.map((name) => page.getByRole("article", { name })),
  },
});
