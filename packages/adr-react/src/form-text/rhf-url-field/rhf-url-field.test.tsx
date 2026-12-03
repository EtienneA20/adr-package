import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RHFUrlField } from "./rhf-url-field";
import { renderInForm } from "../../test-utils";

describe("RHFUrlField", () => {
  it("ajoute https:// à une adresse sans protocole", async () => {
    const { user, form } = renderInForm(<RHFUrlField name="site" label="Site web" />, {
      defaultValues: { site: "" },
    });
    await user.type(screen.getByRole("textbox", { name: "Site web" }), "exemple.fr");
    await user.tab();
    expect(form().getValues("site")).toBe("https://exemple.fr");
  });

  it("garde un protocole existant, un champ vide, et respecte addProtocol={false}", async () => {
    const { user, form } = renderInForm(
      <>
        <RHFUrlField name="a" label="A" />
        <RHFUrlField name="b" label="B" />
        <RHFUrlField name="c" label="C" addProtocol={false} />
      </>,
      { defaultValues: { a: "mailto:x@y.fr", b: "", c: "exemple.fr" } },
    );
    for (const name of ["A", "B", "C"]) {
      await user.click(screen.getByRole("textbox", { name }));
      await user.tab();
    }
    expect(form().getValues()).toEqual({ a: "mailto:x@y.fr", b: "", c: "exemple.fr" });
  });
});
