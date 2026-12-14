import { describe, expect, it } from "vitest";

import { applyCommand, EShapeCommandType } from "../../command";
import {
  createDocument,
  freePlacement,
  type IShapeDocument,
  partWorldContour,
} from "../../document";
import { dimensionDocument, sequentialIds } from "../../test-utils";
import { vec2, vec2Distance } from "../../vector";
import { ESelectionKind } from "../selection-kind";
import { duplicateSelectionCommand } from "./duplicate-selection-command";

const document = dimensionDocument();

/**
 * Écart maximal entre la copie et l'original décalé, ancre par ancre, dans le document.
 *
 * @param source - Document.
 * @param partId - Pièce dupliquée.
 * @param offset - Décalage de la copie.
 * @returns L'écart (mm).
 */
function copyDeviation(source: IShapeDocument, partId: string, offset = vec2(10, -10)): number {
  const command = duplicateSelectionCommand(source, [{ kind: ESelectionKind.PART, partId }], {
    createId: sequentialIds("n"),
    offset,
  });
  const next = applyCommand(source, command!);
  const original = partWorldContour(next.document, partId).outer.anchors;
  const copy = partWorldContour(next.document, "n0").outer.anchors;
  return Math.max(
    ...copy.map((anchor, index) => {
      const expected = original[index]?.position ?? vec2(NaN, NaN);
      return vec2Distance(anchor.position, vec2(expected.x + offset.x, expected.y + offset.y));
    }),
  );
}

describe("duplicateSelectionCommand", () => {
  it("ajoute une copie renommée, déverrouillée et décalée de 10 mm par défaut", () => {
    const locked = createDocument({
      ...document,
      parts: document.parts.map((part) => (part.id === "a" ? { ...part, locked: true } : part)),
    });
    const command = duplicateSelectionCommand(
      locked,
      [{ kind: ESelectionKind.PART, partId: "a" }],
      {
        createId: () => "copie",
      },
    );
    expect(command).toMatchObject({
      type: EShapeCommandType.ADD_PART,
      part: {
        id: "copie",
        name: "Socle (copie)",
        locked: false,
        placement: freePlacement(vec2(30, -10)),
      },
    });
  });

  it("rend libre la copie d'une pièce ancrée, dessinée au même endroit", () => {
    expect(copyDeviation(document, "b")).toBeLessThan(1e-9);
  });

  it("reproduit la rotation et le miroir d'une pièce libre", () => {
    for (const mirrored of [false, true]) {
      const turned = createDocument({
        ...document,
        parts: document.parts.map((part) =>
          part.id === "c"
            ? { ...part, placement: freePlacement(vec2(100, 0), 0.7, mirrored) }
            : part,
        ),
      });
      expect(copyDeviation(turned, "c", vec2(3, 4))).toBeLessThan(1e-9);
    }
  });

  it("duplique plusieurs pièces dans l'ordre du document et ignore le reste", () => {
    const command = duplicateSelectionCommand(
      document,
      [
        { kind: ESelectionKind.PART, partId: "c" },
        { kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o0" },
        { kind: ESelectionKind.PART, partId: "a" },
      ],
      { createId: sequentialIds("n") },
    );
    expect(command?.type).toBe(EShapeCommandType.BATCH);
    expect(
      command?.type === EShapeCommandType.BATCH &&
        command.commands.map((c) => (c.type === EShapeCommandType.ADD_PART ? c.part.name : "")),
    ).toEqual(["Socle (copie)", "Rondelle (copie)"]);
    expect(
      duplicateSelectionCommand(document, [{ kind: ESelectionKind.PART, partId: "z" }]),
    ).toBeUndefined();
  });
});
