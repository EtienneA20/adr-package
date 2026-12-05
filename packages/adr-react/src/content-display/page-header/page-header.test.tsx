import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PageHeader } from "./page-header";

describe("PageHeader", () => {
  it("affiche un titre de niveau 1, le surtitre, la description et les actions", () => {
    render(
      <PageHeader
        overline="Catalogue"
        title="Livres"
        description="1 240 titres"
        actions={<button type="button">Ajouter</button>}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Livres" })).toBeInTheDocument();
    expect(screen.getByText("Catalogue")).toBeInTheDocument();
    expect(screen.getByText("1 240 titres")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ajouter" })).toBeInTheDocument();
  });

  it("accepte un titre de niveau 2 sans contenu facultatif", () => {
    render(<PageHeader title="Détails" component="h2" />);
    expect(screen.getByRole("heading", { level: 2, name: "Détails" })).toBeInTheDocument();
  });
});
