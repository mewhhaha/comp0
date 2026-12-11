import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { button } from "../../test/apg/patterns/button.js";
import { landmarks } from "../../test/apg/patterns/landmarks.js";
import { Pagination, PaginationItem, PaginationList, PaginationPage } from "../index.js";

const ui = (
  <Pagination defaultValue={1} totalPages={3}>
    <PaginationList>
      <PaginationItem>
        <PaginationPage value={1}>1</PaginationPage>
      </PaginationItem>
      <PaginationItem>
        <PaginationPage value={2}>2</PaginationPage>
      </PaginationItem>
      <PaginationItem>
        <PaginationPage value={3}>3</PaginationPage>
      </PaginationItem>
    </PaginationList>
  </Pagination>
);

describeApg("Pagination", landmarks, {
  ui,
  subject: { landmark: page.getByRole("navigation", { name: "Pagination" }), role: "navigation" },
});

describeApg("PaginationPage", button, {
  ui,
  subject: { button: page.getByRole("button", { name: "Page 2" }) },
});
