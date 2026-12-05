import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderInForm } from "../../test-utils";
import { RHFSiretField } from "./rhf-siret-field";

describe("RHFSiretField", () => {
  it("enregistre 14 chiffres et présente le SIRET par groupes", async () => {
    const { user, form } = renderInForm(<RHFSiretField name="siret" label="SIRET" />, {
      defaultValues: { siret: "" },
    });
    const input = screen.getByRole("textbox", { name: "SIRET" });
    expect(input).toHaveAttribute("inputmode", "numeric");
    await user.type(input, "732-829-320-00074-99");
    await user.tab();
    expect(form().getValues("siret")).toBe("73282932000074");
    expect(input).toHaveValue("732 829 320 00074");
  });
});
