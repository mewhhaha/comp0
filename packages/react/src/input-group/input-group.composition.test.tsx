import { Fragment } from "react";
import { expect, it } from "vitest";
import { setup } from "../../test/render.js";
import {
  Description,
  Input,
  InputAdornment,
  InputGroup,
  Label,
  TextArea,
  TextField,
} from "../index.js";

it("keeps adornments out of the field value and submits only the editable text", async () => {
  const { getByRole, getByText, user } = setup(
    <form aria-label="Profile">
      <TextField required>
        <Label>Username</Label>
        <InputGroup>
          <InputAdornment as={Fragment}>
            <span>@</span>
          </InputAdornment>
          <Input name="username" />
          <InputAdornment>.example</InputAdornment>
        </InputGroup>
        <Description>Use lowercase letters.</Description>
      </TextField>
    </form>,
  );
  const field = getByRole("textbox", { name: "Username", description: "Use lowercase letters." });
  await user.click(getByText("@"));
  expect(document.activeElement).toBe(field);
  await user.keyboard("ada");
  await user.click(getByText(".example"));
  expect(document.activeElement).toBe(field);
  const form = getByRole("form") as HTMLFormElement;
  expect([...new FormData(form)]).toEqual([["username", "ada"]]);
});

it("focuses a textarea from the padding without hijacking actions or cancelled clicks", async () => {
  const { getByRole, getByText, user } = setup(
    <InputGroup as="fieldset" aria-label="Comment">
      <TextArea aria-label="Message" />
      <InputAdornment onClick={(event) => event.preventDefault()}>Note</InputAdornment>
      <InputAdornment>
        <button type="button">
          <span>Attach</span>
        </button>
      </InputAdornment>
    </InputGroup>,
  );
  await user.click(getByRole("group"));
  expect(document.activeElement).toBe(getByRole("textbox"));
  await user.click(getByText("Attach"));
  expect(document.activeElement).toBe(getByRole("button"));
  await user.click(getByText("Note"));
  expect(document.activeElement).not.toBe(getByRole("textbox"));
});
