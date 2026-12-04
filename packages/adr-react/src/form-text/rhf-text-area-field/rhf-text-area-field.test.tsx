import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderInForm } from "../../test-utils";
import { RHFTextAreaField } from "./rhf-text-area-field";

describe("RHFTextAreaField", () => {
  it("saisit un texte sur plusieurs lignes avec un compteur", async () => {
    const { user, form } = renderInForm(
      <RHFTextAreaField name="summary" label="Résumé" maxLength={100} />,
      { defaultValues: { summary: "" } },
    );
    const area = screen.getByRole("textbox", { name: "Résumé" });
    expect(area.tagName).toBe("TEXTAREA");
    await user.type(area, "Ligne 1{Enter}Ligne 2");
    expect(form().getValues("summary")).toBe("Ligne 1\nLigne 2");
    expect(screen.getByText("15 / 100")).toBeInTheDocument();
  });

  it("masque le compteur sur demande ou sans longueur maximale", () => {
    renderInForm(
      <>
        <RHFTextAreaField
          name="a"
          label="A"
          maxLength={10}
          showCounter={false}
          minRows={2}
          maxRows={4}
        />
        <RHFTextAreaField name="b" label="B" />
      </>,
      { defaultValues: { a: "", b: "" } },
    );
    expect(screen.queryByText(/\/ 10/)).not.toBeInTheDocument();
  });
});
