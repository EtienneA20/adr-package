import { describe, expect, it } from "vitest";

import { createDocument, findPart, type IShapeDocument } from "../../document";
import { EHandleSide } from "../../edit";
import { EShapeErrorCode } from "../../errors";
import { dimensionDocument } from "../../test-utils";
import { vec2, vec2Add } from "../../vector";
import { ESelectionKind } from "../selection-kind";
import { hitTest } from "./hit-test";

const document = dimensionDocument();
const circle = findPart(document, "c");
const c0 = circle.contour.outer.anchors[0] ?? circle.contour.outer.anchors[1];
const handleTip = vec2Add(
  vec2Add(vec2(100, 0), c0?.position ?? vec2(0, 0)),
  c0?.handleOut ?? vec2(0, 0),
);

/**
 * Document de test avec une pièce verrouillée.
 *
 * @param partId - Pièce à verrouiller.
 * @returns Le document.
 */
function lockedDocument(partId: string): IShapeDocument {
  return createDocument({
    ...document,
    parts: document.parts.map((part) => (part.id === partId ? { ...part, locked: true } : part)),
  });
}

describe("hitTest", () => {
  it("atteint une ancre, puis un segment, puis l'intérieur d'une pièce", () => {
    expect(hitTest(document, vec2(20.5, 0.2), { tolerance: 1 })).toEqual({
      item: { kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o0" },
      point: vec2(20, 0),
    });
    const segment = hitTest(document, vec2(25, 0.3), { tolerance: 1 });
    expect(segment?.item).toEqual({ kind: ESelectionKind.SEGMENT, partId: "a", anchorId: "o0" });
    expect(segment?.location?.anchorId).toBe("o0");
    expect(segment?.point.x).toBeCloseTo(25, 3);
    expect(hitTest(document, vec2(22, 5), { tolerance: 0.5 })).toEqual({
      item: { kind: ESelectionKind.PART, partId: "a" },
      point: vec2(22, 5),
    });
  });

  it("n'atteint rien dans un trou ni loin des pièces", () => {
    expect(hitTest(document, vec2(25, 5), { tolerance: 0.5 })).toBeUndefined();
    expect(hitTest(document, vec2(60, 60), { tolerance: 0.5 })).toBeUndefined();
  });

  it("préfère la pièce du dessus à distance égale", () => {
    expect(hitTest(document, vec2(30, 0), { tolerance: 1 })?.item).toEqual({
      kind: ESelectionKind.ANCHOR,
      partId: "b",
      anchorId: "p0",
    });
  });

  it("atteint les poignées non nulles des seules ancres sélectionnées", () => {
    const anchorId = c0?.id ?? "";
    const handle = { kind: ESelectionKind.HANDLE, partId: "c", anchorId, side: EHandleSide.OUT };
    for (const selection of [
      [{ kind: ESelectionKind.ANCHOR, partId: "c", anchorId } as const],
      [{ ...handle, side: EHandleSide.IN }],
    ]) {
      expect(hitTest(document, handleTip, { tolerance: 0.3, selection })?.item).toEqual(handle);
    }
    // Sans sélection, la poignée n'est pas atteignable et sa pointe est hors de la pièce.
    expect(hitTest(document, handleTip, { tolerance: 0.3 })).toBeUndefined();
    const missing = [{ kind: ESelectionKind.ANCHOR, partId: "c", anchorId: "z" } as const];
    expect(hitTest(document, handleTip, { tolerance: 0.3, selection: missing })).toBeUndefined();
    const square = [{ kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o0" } as const];
    expect(hitTest(document, vec2(20, 0), { tolerance: 1, selection: square })?.item.kind).toBe(
      ESelectionKind.ANCHOR,
    );
  });

  it("limite les types atteignables et atteint une pièce par son bord", () => {
    const partOnly = { tolerance: 0.5, kinds: [ESelectionKind.PART] };
    expect(hitTest(document, vec2(19.7, 5), partOnly)?.item).toEqual({
      kind: ESelectionKind.PART,
      partId: "a",
    });
    expect(
      hitTest(document, vec2(22, 5), { tolerance: 0.5, kinds: [ESelectionKind.ANCHOR] }),
    ).toBeUndefined();
  });

  it("ignore les pièces verrouillées", () => {
    expect(hitTest(lockedDocument("a"), vec2(22, 5), { tolerance: 0.5 })).toBeUndefined();
  });

  it("lève INVALID_ARGUMENT pour un rayon d'atteinte non positif", () => {
    expect(() => hitTest(document, vec2(0, 0), { tolerance: 0 })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
