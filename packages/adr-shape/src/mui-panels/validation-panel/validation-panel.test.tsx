import { act, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { createContour } from "../../create";
import { createDocument, createPart, validateDocument } from "../../document";
import { renderInEditor } from "../../mui-test-utils";
import { ESelectionKind } from "../../selection";
import { polygon, square, twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { ValidationPanel } from "./validation-panel";

/**
 * Document à problèmes : un contour croisé (erreur) et un carré tourné en sens horaire.
 *
 * @returns Le document.
 */
function brokenDocument() {
  const bowTie = polygon("x", [vec2(0, 0), vec2(10, 10), vec2(10, 0), vec2(0, 10)]);
  return createDocument({
    parts: [
      createPart(createContour(bowTie), { id: "n", name: "Nœud" }),
      createPart(createContour(square("s", vec2(20, 0), 5, true)), { id: "s", name: "Carré" }),
    ],
  });
}

describe("ValidationPanel", () => {
  it("explique qu'il n'y a aucun problème", () => {
    renderInEditor(<ValidationPanel />, { document: twoPartDocument() });
    expect(screen.getByRole("region", { name: "Problèmes" })).toHaveTextContent("Aucun problème.");
  });

  it("liste chaque problème avec sa gravité et sa pièce, et sélectionne la pièce", async () => {
    const document = brokenDocument();
    const issues = validateDocument(document);
    const { store, user } = renderInEditor(<ValidationPanel />, { document });
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(issues.length);
    expect(screen.getAllByText(/^Erreur : /).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/^Avertissement : /).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Pièce « Nœud »").length).toBeGreaterThan(0);
    const [first] = buttons;
    if (!first) throw new Error("problème attendu");
    await user.click(first);
    expect(store.getState().selection).toEqual([
      { kind: ESelectionKind.PART, partId: issues[0]?.partId },
    ]);
  });

  it("range chaque problème dans un élément de liste", () => {
    const document = brokenDocument();
    renderInEditor(<ValidationPanel />, { document });
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items).toHaveLength(validateDocument(document).length);
    for (const item of items) expect(within(item).getByRole("button")).toBeInTheDocument();
  });

  it("ne sélectionne pas une pièce verrouillée", () => {
    const { store } = renderInEditor(<ValidationPanel />, { document: brokenDocument() });
    act(() => {
      store.execute({ type: EShapeCommandType.SET_PART_LOCKED, partId: "n", locked: true });
      store.execute({ type: EShapeCommandType.SET_PART_LOCKED, partId: "s", locked: true });
    });
    for (const button of screen.getAllByRole("button")) {
      expect(button).toHaveAttribute("aria-disabled", "true");
    }
  });
});
