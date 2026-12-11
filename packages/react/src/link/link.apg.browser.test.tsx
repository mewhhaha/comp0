import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { link } from "../../test/apg/patterns/link.js";
import { Link } from "../index.js";

const subject = { link: page.getByRole("link", { name: "Read more" }) };

describeApg("Link", link, {
  ui: <Link href="#details">Read more</Link>,
  subject,
});

describeApg("Link as a span", link, {
  ui: <Link as="span">Read more</Link>,
  subject,
});
