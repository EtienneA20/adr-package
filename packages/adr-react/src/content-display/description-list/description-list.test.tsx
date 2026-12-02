import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DescriptionList } from "./description-list";

describe("DescriptionList", () => {
  it("rend une liste de description sémantique, avec « — » pour une valeur absente", () => {
    const { container } = render(
      <DescriptionList
        columns={2}
        sx={{ mb: 1 }}
        items={[
          { label: "Titre", value: "Germinal" },
          { label: "Auteur", value: null },
          { label: "Résumé", value: "", fullWidth: true },
        ]}
      />,
    );
    expect(container.querySelector("dl")).not.toBeNull();
    const terms = screen.getAllByRole("term").map((term) => term.textContent);
    const definitions = screen
      .getAllByRole("definition")
      .map((definition) => definition.textContent);
    expect(terms).toEqual(["Titre", "Auteur", "Résumé"]);
    expect(definitions).toEqual(["Germinal", "—", "—"]);
  });
});
