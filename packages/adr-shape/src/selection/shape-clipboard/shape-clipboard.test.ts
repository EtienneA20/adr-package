import { describe, expect, it } from "vitest";

import { applyCommand, EShapeCommandType } from "../../command";
import { createDocument, type IShapeDocument, partWorldContour } from "../../document";
import { createMaterial } from "../../material";
import { dimensionDocument, sequentialIds } from "../../test-utils";
import { vec2 } from "../../vector";
import { ESelectionKind } from "../selection-kind";
import { copySelection, pasteCommand } from "./shape-clipboard";

const base = dimensionDocument();
const DOCUMENT: IShapeDocument = {
  ...base,
  materials: ["noyer", "acier", "liège", "inutile"].map((id) => createMaterial({ id })),
  parts: base.parts.map((part) =>
    part.id === "a"
      ? {
          ...part,
          locked: true,
          appearance: {
            materialId: "noyer",
            zoneMaterials: { side: "acier" },
            patterns: [
              {
                id: "m",
                zones: ["side"],
                width: 1,
                step: 1,
                offset: 0,
                normalMap: "m.webp",
                strength: 1,
                materialId: "liège",
              },
            ],
          },
        }
      : part,
  ),
};

const part = (partId: string) => ({ kind: ESelectionKind.PART, partId });

describe("copySelection et pasteCommand", () => {
  it("colle dans un autre document les pièces, là où elles étaient, et leurs matériaux", () => {
    const clipboard = copySelection(DOCUMENT, [part("b"), part("a")]);
    expect(clipboard?.parts.map(({ id }) => id)).toEqual(["a", "b"]);
    expect(clipboard?.materials.map(({ id }) => id)).toEqual(["noyer", "acier", "liège"]);
    const target = createDocument({ materials: [createMaterial({ id: "noyer", name: "Autre" })] });
    const copied = JSON.parse(JSON.stringify(clipboard)) as NonNullable<typeof clipboard>;
    const command = pasteCommand(target, copied, {
      offset: vec2(0, 0),
      createId: sequentialIds("n"),
    });
    const next = applyCommand(target, command!).document;
    expect(next.parts.map(({ id, locked }) => [id, locked])).toEqual([
      ["n0", false],
      ["n1", false],
    ]);
    expect(next.materials.map(({ name }) => name)[0]).toBe("Autre");
    expect(next.materials).toHaveLength(3);
    // La pièce ancrée est devenue libre, sans bouger.
    const [from] = partWorldContour(DOCUMENT, "b").outer.anchors;
    const [to] = partWorldContour(next, "n1").outer.anchors;
    expect(to?.position).toEqual(from?.position);
  });

  it("décale par défaut la copie de 10 mm", () => {
    const clipboard = copySelection(DOCUMENT, [part("c")]);
    expect(pasteCommand(DOCUMENT, clipboard!)).toMatchObject({
      type: EShapeCommandType.ADD_PART,
      part: { name: "Rondelle", placement: { position: vec2(110, -10) } },
    });
  });

  it("ne copie rien sans pièce sélectionnée", () => {
    const anchor = { kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o0" };
    expect(copySelection(DOCUMENT, [anchor])).toBeUndefined();
    expect(pasteCommand(DOCUMENT, { parts: [], materials: [] })).toBeUndefined();
  });
});
