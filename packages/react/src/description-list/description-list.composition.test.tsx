import { Fragment } from "react";
import { expect, it } from "vitest";
import { setup } from "../../test/render.js";
import { DescriptionList, DescriptionGroup, DescriptionTerm, DescriptionValue } from "./index.js";

it("keeps several native terms and definitions in the same group without adding tab stops", async () => {
  const { container, getAllByRole, user } = setup(
    <DescriptionList>
      <DescriptionGroup>
        <DescriptionTerm>Venue</DescriptionTerm>
        <DescriptionTerm as={Fragment}>
          <dt>Meeting point</dt>
        </DescriptionTerm>
        <DescriptionValue>North pier</DescriptionValue>
        <DescriptionValue>
          <a href="#directions">Directions</a>
        </DescriptionValue>
      </DescriptionGroup>
    </DescriptionList>,
  );
  expect(getAllByRole("term")).toHaveLength(2);
  expect(getAllByRole("definition")).toHaveLength(2);
  expect(container.querySelector("dl > div > dt + dt + dd + dd a")).toBeTruthy();
  await user.tab();
  expect(document.activeElement).toBe(container.querySelector("a"));
});
