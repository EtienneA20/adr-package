import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { twoPartDocument } from "../../test-utils";
import { ELengthUnit } from "../../units";
import { applyCommand } from "../apply-command";
import { EShapeCommandType } from "../command-type";

describe("commandes du document", () => {
  const document = twoPartDocument();

  it("change l'unité d'affichage, l'inverse rétablit la précédente", () => {
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.SET_DISPLAY_UNIT,
      unit: ELengthUnit.INCH,
    });
    expect(next.displayUnit).toBe(ELengthUnit.INCH);
    expect(next.parts).toBe(document.parts);
    expect(inverse).toEqual({
      type: EShapeCommandType.SET_DISPLAY_UNIT,
      unit: ELengthUnit.MILLIMETER,
    });
    expect(applyCommand(next, inverse).document).toEqual(document);
  });

  it("change la grille, l'inverse rétablit la précédente", () => {
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.SET_GRID,
      grid: { spacing: 5, subdivisions: 2 },
    });
    expect(next.grid).toEqual({ spacing: 5, subdivisions: 2 });
    expect(applyCommand(next, inverse).document).toEqual(document);
  });

  it.each([
    { spacing: 0, subdivisions: 2 },
    { spacing: -1, subdivisions: 2 },
    { spacing: Number.NaN, subdivisions: 2 },
    { spacing: Number.POSITIVE_INFINITY, subdivisions: 2 },
    { spacing: 5, subdivisions: 0 },
    { spacing: 5, subdivisions: 1.5 },
  ])("refuse la grille %o (INVALID_ARGUMENT)", (grid) => {
    expect(() => applyCommand(document, { type: EShapeCommandType.SET_GRID, grid })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });

  it("remplace les métadonnées du document, l'inverse rétablit les précédentes", () => {
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.SET_DOCUMENT_METADATA,
      metadata: { auteur: "Atelier" },
    });
    expect(next.metadata).toEqual({ auteur: "Atelier" });
    expect(inverse).toEqual({
      type: EShapeCommandType.SET_DOCUMENT_METADATA,
      metadata: { titre: "Essai" },
    });
    expect(applyCommand(next, inverse).document).toEqual(document);
  });
});
