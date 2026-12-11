import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { table } from "../../test/apg/patterns/table.js";
import {
  Comparison,
  ComparisonBody,
  ComparisonFeature,
  ComparisonHeader,
  ComparisonOption,
  ComparisonRow,
  ComparisonValue,
} from "../index.js";

describeApg("Comparison", table, {
  ui: (
    <Comparison aria-label="Plans compared">
      <ComparisonHeader>
        <ComparisonRow>
          <th scope="col">Feature</th>
          <ComparisonOption value="free">Free</ComparisonOption>
          <ComparisonOption value="team">Team</ComparisonOption>
        </ComparisonRow>
      </ComparisonHeader>
      <ComparisonBody>
        <ComparisonRow>
          <ComparisonFeature>Projects</ComparisonFeature>
          <ComparisonValue option="free">3</ComparisonValue>
          <ComparisonValue option="team">Unlimited</ComparisonValue>
        </ComparisonRow>
      </ComparisonBody>
    </Comparison>
  ),
  subject: {
    table: page.getByRole("table", { name: "Plans compared" }),
    columns: ["Feature", "Free", "Team"].map((name) => page.getByRole("columnheader", { name })),
  },
});
