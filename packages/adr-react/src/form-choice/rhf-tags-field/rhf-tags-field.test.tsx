import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderInForm } from "../../test-utils";
import { RHFTagsField } from "./rhf-tags-field";

describe("RHFTagsField", () => {
  it("ajoute des étiquettes libres sans doublon et les retire au clavier", async () => {
    const { user, form } = renderInForm(
      <RHFTagsField name="keywords" label="Mots-clés" suggestions={["roman", "science-fiction"]} />,
      { defaultValues: { keywords: [] } },
    );
    const input = screen.getByRole("combobox", { name: "Mots-clés" });
    await user.type(input, " désert {Enter}");
    await user.type(input, "Désert{Enter}");
    await user.type(input, "scien");
    await user.click(screen.getByRole("option", { name: "science-fiction" }));
    expect(form().getValues("keywords")).toEqual(["désert", "science-fiction"]);
    await user.keyboard("{Backspace}");
    expect(form().getValues("keywords")).toEqual(["désert"]);
  });

  it("bloque la saisie au-delà du nombre maximal", async () => {
    const { user, form } = renderInForm(
      <RHFTagsField name="keywords" label="Mots-clés" maxTags={2} placeholder="Ajouter…" />,
      { defaultValues: { keywords: ["a", "b"] } },
    );
    const input = screen.getByRole("combobox", { name: "Mots-clés" });
    expect(input).toHaveAttribute("readonly");
    expect(input).not.toHaveAttribute("placeholder");
    await user.type(input, "c{Enter}");
    expect(form().getValues("keywords")).toEqual(["a", "b"]);
  });

  it("traite une valeur qui n'est pas un tableau comme vide", () => {
    renderInForm(<RHFTagsField name="keywords" label="Mots-clés" />, {
      defaultValues: { keywords: "x" },
    });
    expect(screen.queryByRole("button", { name: "x" })).not.toBeInTheDocument();
  });
});
