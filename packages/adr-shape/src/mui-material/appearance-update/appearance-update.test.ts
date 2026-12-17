import { describe, expect, it } from "vitest";

import { applyCommand, EShapeCommandType } from "../../command";
import { createDocument, findPart, type IPart } from "../../document";
import { createMaterial, createSurfacePattern, ESurfaceZone } from "../../material";
import { twoPartDocument } from "../../test-utils";
import {
  assignCommand,
  assignMaterial,
  duplicateCommand,
  freeMaterialId,
  partsUsing,
  targetMaterialId,
} from "./appearance-update";

const OAK = createMaterial({ id: "chene", name: "Chêne" });
const BASE = twoPartDocument();
const A = findPart(BASE, "a");
const DRESSED: IPart = {
  ...A,
  appearance: { materialId: "chene", zoneMaterials: { side: "noyer" }, patterns: [] },
};

describe("appearance-update", () => {
  it("lit le matériau désigné pour la pièce ou pour une zone", () => {
    expect(targetMaterialId(DRESSED, "part")).toBe("chene");
    expect(targetMaterialId(DRESSED, ESurfaceZone.SIDE)).toBe("noyer");
    expect(targetMaterialId(A, ESurfaceZone.TOP)).toBeUndefined();
  });

  it("attribue ou retire un matériau pour la pièce ou une zone", () => {
    expect(assignMaterial(A, "part", "chene")).toEqual({
      materialId: "chene",
      zoneMaterials: {},
      patterns: [],
    });
    expect(assignMaterial(DRESSED, "part", undefined)).toEqual({
      zoneMaterials: { side: "noyer" },
      patterns: [],
    });
    expect(assignMaterial(DRESSED, ESurfaceZone.TOP, "erable").zoneMaterials).toEqual({
      side: "noyer",
      top: "erable",
    });
    expect(assignMaterial(DRESSED, ESurfaceZone.SIDE, undefined).zoneMaterials).toEqual({});
  });

  it("compte les pièces qui utilisent un matériau, motifs compris", () => {
    const pattern = createSurfacePattern({
      step: 2,
      normalMap: "n.webp",
      materialId: "laiton",
    });
    const document = createDocument({
      ...BASE,
      materials: [OAK],
      parts: BASE.parts.map((part, index) =>
        index === 0 ? DRESSED : { ...part, appearance: { zoneMaterials: {}, patterns: [pattern] } },
      ),
    });
    expect(partsUsing(document, "chene")).toBe(1);
    expect(partsUsing(document, "noyer")).toBe(1);
    expect(partsUsing(document, "laiton")).toBe(1);
    expect(partsUsing(BASE, "chene")).toBe(0);
  });

  it("dérive un identifiant libre", () => {
    const document = createDocument({
      ...BASE,
      materials: [OAK, createMaterial({ id: "chene-2" })],
    });
    expect(freeMaterialId(document, "chene")).toBe("chene-3");
    expect(freeMaterialId(BASE, "chene")).toBe("chene-2");
  });

  it("copie un nouveau matériau dans le document et le désigne, en une commande", () => {
    const command = assignCommand(BASE, A, "part", OAK);
    const { document } = applyCommand(BASE, command);
    expect(document.materials).toEqual([OAK]);
    expect(findPart(document, "a").appearance?.materialId).toBe("chene");
    const again = assignCommand(document, findPart(document, "b"), ESurfaceZone.TOP, {
      ...OAK,
      name: "autre version",
    });
    expect(again).toMatchObject({ type: EShapeCommandType.BATCH });
    const next = applyCommand(document, again).document;
    expect(next.materials).toEqual([OAK]);
    expect(findPart(next, "b").appearance?.zoneMaterials.top).toBe("chene");
  });

  it("duplique un matériau pour une zone de la pièce seulement", () => {
    const document = createDocument({
      ...BASE,
      materials: [OAK],
      parts: BASE.parts.map((part) => ({
        ...part,
        appearance: { materialId: "chene", zoneMaterials: {}, patterns: [] },
      })),
    });
    const a = findPart(document, "a");
    const next = applyCommand(
      document,
      duplicateCommand(document, a, ESurfaceZone.SIDE, { material: OAK, name: "Chêne (copie)" }),
    ).document;
    expect(next.materials.map(({ id, name }) => [id, name])).toEqual([
      ["chene", "Chêne"],
      ["chene-2", "Chêne (copie)"],
    ]);
    expect(findPart(next, "a").appearance).toMatchObject({
      materialId: "chene",
      zoneMaterials: { side: "chene-2" },
    });
    expect(findPart(next, "b").appearance?.zoneMaterials).toEqual({});
  });
});
