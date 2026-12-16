import { describe, expect, it } from "vitest";

import { createDocument, findPart, type IShapeDocument } from "../../document";
import { EShapeErrorCode } from "../../errors";
import {
  createMaterial,
  createSurfacePattern,
  ESurfaceZone,
  type IPartAppearance,
} from "../../material";
import { shapeErrorOf, twoPartDocument } from "../../test-utils";
import { createExtrusion } from "../../volume";
import { applyCommand } from "../apply-command";
import { EShapeCommandType } from "../command-type";

const WALNUT = createMaterial({ id: "noyer", name: "Noyer" });
const OAK = createMaterial({ id: "chene", name: "Chêne" });
const pattern = createSurfacePattern({ id: "stries", step: 2, normalMap: "n.webp" });

/** Applique une commande puis son inverse, et vérifie le retour au document d'origine. */
function roundTrip(document: IShapeDocument, command: Parameters<typeof applyCommand>[1]) {
  const { document: next, inverse } = applyCommand(document, command);
  expect(applyCommand(next, inverse).document).toEqual(document);
  return next;
}

describe("commandes des matériaux", () => {
  const base = twoPartDocument();

  it("ajoute un matériau à la fin ou à une position, et l'annule", () => {
    const one = roundTrip(base, { type: EShapeCommandType.SET_MATERIAL, material: WALNUT });
    expect(one.materials).toEqual([WALNUT]);
    const two = roundTrip(one, { type: EShapeCommandType.SET_MATERIAL, material: OAK, index: 0 });
    expect(two.materials.map(({ id }) => id)).toEqual(["chene", "noyer"]);
  });

  it("remplace un matériau à sa place, et rend l'ancien à l'annulation", () => {
    const document = createDocument({ ...base, materials: [WALNUT, OAK] });
    const darker = { ...WALNUT, color: "#3a2a1a" };
    const next = roundTrip(document, { type: EShapeCommandType.SET_MATERIAL, material: darker });
    expect(next.materials).toEqual([darker, OAK]);
  });

  it("refuse un matériau invalide", () => {
    const material = { ...WALNUT, roughness: 3 };
    expect(
      shapeErrorOf(() => applyCommand(base, { type: EShapeCommandType.SET_MATERIAL, material })),
    ).toMatchObject({ code: EShapeErrorCode.INVALID_ARGUMENT });
  });

  it("retire un matériau inutilisé, et le remet à sa place à l'annulation", () => {
    const document = createDocument({ ...base, materials: [WALNUT, OAK] });
    const next = roundTrip(document, {
      type: EShapeCommandType.REMOVE_MATERIAL,
      materialId: "noyer",
    });
    expect(next.materials).toEqual([OAK]);
    expect(
      shapeErrorOf(() =>
        applyCommand(next, { type: EShapeCommandType.REMOVE_MATERIAL, materialId: "noyer" }),
      ),
    ).toMatchObject({ code: EShapeErrorCode.MATERIAL_NOT_FOUND, details: { materialId: "noyer" } });
  });

  it.each<[string, IPartAppearance]>([
    ["par défaut", { materialId: "noyer", zoneMaterials: {}, patterns: [] }],
    ["par zone", { zoneMaterials: { [ESurfaceZone.SIDE]: "noyer" }, patterns: [] }],
    ["par un motif", { zoneMaterials: {}, patterns: [{ ...pattern, materialId: "noyer" }] }],
  ])("refuse de retirer un matériau utilisé %s", (_label, appearance) => {
    const document = createDocument({ ...base, materials: [WALNUT] });
    const dressed = applyCommand(document, {
      type: EShapeCommandType.SET_PART_APPEARANCE,
      partId: "a",
      appearance,
    }).document;
    expect(
      shapeErrorOf(() =>
        applyCommand(dressed, { type: EShapeCommandType.REMOVE_MATERIAL, materialId: "noyer" }),
      ),
    ).toMatchObject({
      code: EShapeErrorCode.MATERIAL_IN_USE,
      details: { materialId: "noyer", partId: "a" },
    });
  });
});

describe("SET_PART_APPEARANCE", () => {
  const base = twoPartDocument();
  const appearance: IPartAppearance = {
    materialId: "noyer",
    zoneMaterials: {},
    patterns: [pattern],
  };

  it("donne, remplace et retire une apparence, chaque fois annulable", () => {
    const dressed = roundTrip(base, {
      type: EShapeCommandType.SET_PART_APPEARANCE,
      partId: "a",
      appearance,
    });
    expect(findPart(dressed, "a").appearance).toBe(appearance);
    const changed = roundTrip(dressed, {
      type: EShapeCommandType.SET_PART_APPEARANCE,
      partId: "a",
      appearance: { ...appearance, materialId: "chene" },
    });
    expect(findPart(changed, "a").appearance?.materialId).toBe("chene");
    const bare = roundTrip(changed, { type: EShapeCommandType.SET_PART_APPEARANCE, partId: "a" });
    expect(findPart(bare, "a")).not.toHaveProperty("appearance");
  });

  it("garde le volume en changeant l'apparence, et l'apparence en changeant le volume", () => {
    const volume = createExtrusion(4);
    const solid = applyCommand(base, {
      type: EShapeCommandType.SET_PART_VOLUME,
      partId: "a",
      volume,
    }).document;
    const dressed = applyCommand(solid, {
      type: EShapeCommandType.SET_PART_APPEARANCE,
      partId: "a",
      appearance,
    }).document;
    expect(findPart(dressed, "a").volume).toBe(volume);
    const flat = applyCommand(dressed, {
      type: EShapeCommandType.SET_PART_VOLUME,
      partId: "a",
    }).document;
    expect(findPart(flat, "a").appearance).toBe(appearance);
    expect(findPart(flat, "a")).not.toHaveProperty("volume");
  });

  it("refuse un motif invalide ou deux motifs de même identifiant", () => {
    const set = (patterns: IPartAppearance["patterns"]) => () =>
      applyCommand(base, {
        type: EShapeCommandType.SET_PART_APPEARANCE,
        partId: "a",
        appearance: { zoneMaterials: {}, patterns },
      });
    expect(shapeErrorOf(set([{ ...pattern, step: 0 }]))).toMatchObject({
      code: EShapeErrorCode.INVALID_ARGUMENT,
    });
    expect(shapeErrorOf(set([pattern, pattern]))).toMatchObject({
      code: EShapeErrorCode.DUPLICATE_ID,
      details: { id: "stries" },
    });
  });
});
