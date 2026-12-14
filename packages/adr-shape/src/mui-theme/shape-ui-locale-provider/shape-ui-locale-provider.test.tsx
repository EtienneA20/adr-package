import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SHAPE_UI_LOCALE_EN } from "../shape-ui-locale-en";
import { ShapeUiLocaleProvider, useShapeUiLocale } from "./shape-ui-locale-provider";

/**
 * Affiche le titre du panneau des pièces dans la locale courante.
 *
 * @returns Le titre.
 */
function PartsTitle() {
  return <h2>{useShapeUiLocale().parts.title}</h2>;
}

describe("ShapeUiLocaleProvider", () => {
  it("fournit la locale donnée", () => {
    render(
      <ShapeUiLocaleProvider locale={SHAPE_UI_LOCALE_EN}>
        <PartsTitle />
      </ShapeUiLocaleProvider>,
    );
    expect(screen.getByRole("heading")).toHaveTextContent("Parts");
  });
});

describe("useShapeUiLocale", () => {
  it("lit la locale française sans fournisseur", () => {
    render(<PartsTitle />);
    expect(screen.getByRole("heading")).toHaveTextContent("Pièces");
  });
});
