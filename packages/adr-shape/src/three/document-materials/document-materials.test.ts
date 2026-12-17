import {
  type Material,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Texture,
  TextureLoader,
} from "three";
import { describe, expect, it, vi } from "vitest";

import { createContour, createRectanglePath } from "../../create";
import { createDocument, createPart, type IPart } from "../../document";
import { createMaterial, createSurfacePattern, ESurfaceZone } from "../../material";
import { EMeshGroupKind, type IMeshGroup } from "../../mesh-data";
import { vec2 } from "../../vector";
import { createTextureCache } from "../texture-cache";
import { createDocumentMaterials } from "./document-materials";

const OAK = createMaterial({ id: "chene", name: "Chêne", maps: { normal: "chene-n.webp" } });
const WALNUT = createMaterial({ id: "noyer", name: "Noyer" });
const BRASS = createMaterial({ id: "laiton", name: "Laiton", metalness: 1 });

/**
 * Pièce rectangulaire.
 *
 * @param id - Identifiant.
 * @param appearance - Apparence.
 * @returns La pièce.
 */
function part(id: string, appearance?: IPart["appearance"]): IPart {
  return createPart(createContour(createRectanglePath(vec2(0, 0), 40, 20)), {
    id,
    ...(appearance ? { appearance } : {}),
  });
}

const PATTERNS = [
  createSurfacePattern({ id: "stries", step: 2, offset: 1, normalMap: "stries.webp" }),
  createSurfacePattern({
    id: "gravure",
    step: 4,
    normalMap: "gravure.webp",
    strength: 0.5,
    materialId: "laiton",
  }),
];

const DOCUMENT = createDocument({
  materials: [OAK, WALNUT, BRASS],
  parts: [
    part("a", {
      materialId: "chene",
      zoneMaterials: { [ESurfaceZone.SIDE]: "noyer" },
      patterns: PATTERNS,
    }),
    part("b", { materialId: "chene", zoneMaterials: {}, patterns: [] }),
    part("c", { zoneMaterials: {}, patterns: PATTERNS }),
  ],
});

/**
 * Zone de maillage.
 *
 * @param kind - Nature.
 * @param extra - Motif et zone recouverte.
 * @returns La zone.
 */
function group(kind: EMeshGroupKind, extra: Partial<IMeshGroup> = {}): IMeshGroup {
  return { kind, start: 0, count: 3, ...extra };
}

/**
 * Matériau standard (ou physique), vérifié.
 *
 * @param material - Matériau.
 * @returns Le même matériau, typé.
 */
function standard(material: Material): MeshStandardMaterial {
  if (!(material instanceof MeshStandardMaterial)) throw new Error("matériau inattendu");
  return material;
}

/**
 * Matériaux du document avec un chargeur simulé.
 *
 * @param previewColors - Couleurs d'aperçu.
 * @returns Les matériaux et les URL chargées.
 */
function materials(previewColors?: { readonly top: string }): {
  readonly result: ReturnType<typeof createDocumentMaterials>;
  readonly urls: string[];
} {
  const urls: string[] = [];
  const textures = createTextureCache({
    load: (url) => {
      urls.push(url);
      return new Texture();
    },
  });
  return {
    result: createDocumentMaterials(DOCUMENT, {
      textures,
      ...(previewColors ? { previewColors } : {}),
    }),
    urls,
  };
}

describe("createDocumentMaterials", () => {
  it("donne à chaque zone le matériau de la pièce ou de la zone, partagé entre pièces", () => {
    const { result } = materials();
    const top = result.materialFor(group(EMeshGroupKind.TOP), "a");
    const side = result.materialFor(group(EMeshGroupKind.SIDE), "a");
    expect(top).toBeInstanceOf(MeshPhysicalMaterial);
    expect(top.userData).toEqual({ materialId: "chene" });
    expect(side.userData).toEqual({ materialId: "noyer" });
    expect(result.materialFor(group(EMeshGroupKind.TOP), "b")).toBe(top);
  });

  it("garde le matériau d'aperçu sans matériau ou pour une pièce inconnue", () => {
    const { result } = materials({ top: "#ff0000" });
    const preview = result.materialFor(group(EMeshGroupKind.TOP), "c");
    expect(preview).toBeInstanceOf(MeshStandardMaterial);
    expect(preview.name).toBe(EMeshGroupKind.TOP);
    expect(standard(preview).color.getHexString()).toBe("ff0000");
    expect(result.materialFor(group(EMeshGroupKind.TOP), "inconnue")).toBe(preview);
  });

  it("pose la carte de normales du motif sur le matériau de la zone recouverte", () => {
    const { result, urls } = materials();
    const covered = { patternId: "stries", coveredZone: ESurfaceZone.TOP };
    const material = result.materialFor(group(EMeshGroupKind.PATTERN, covered), "a");
    expect(material).toBeInstanceOf(MeshPhysicalMaterial);
    expect(material.userData).toEqual({ materialId: "chene" });
    expect(material.name).toBe("stries");
    const { normalMap, normalScale } = standard(material);
    expect(normalMap?.repeat.toArray()).toEqual([0.5, 0.5]);
    expect(normalMap?.offset.toArray()).toEqual([-0.5, 0]);
    expect(normalScale.toArray()).toEqual([1, 1]);
    expect(urls).toEqual(["chene-n.webp", "stries.webp"]);
    expect(result.materialFor(group(EMeshGroupKind.PATTERN, covered), "a")).toBe(material);
    const side = { patternId: "stries", coveredZone: ESurfaceZone.SIDE };
    const onSide = result.materialFor(group(EMeshGroupKind.PATTERN, side), "a");
    expect(onSide.userData).toEqual({ materialId: "noyer" });
  });

  it("préfère le matériau du motif, et l'aperçu de la zone recouverte faute de matériau", () => {
    const { result } = materials();
    const engraved = standard(
      result.materialFor(
        group(EMeshGroupKind.PATTERN, { patternId: "gravure", coveredZone: ESurfaceZone.TOP }),
        "c",
      ),
    );
    expect(engraved.userData).toEqual({ materialId: "laiton" });
    expect(engraved.normalScale.toArray()).toEqual([0.5, 0.5]);
    const grooves = standard(
      result.materialFor(
        group(EMeshGroupKind.PATTERN, { patternId: "stries", coveredZone: ESurfaceZone.SIDE }),
        "c",
      ),
    );
    expect(grooves).not.toBeInstanceOf(MeshPhysicalMaterial);
    expect(grooves.name).toBe("stries");
    expect(grooves.normalMap).not.toBeNull();
    const sidePreview = standard(result.materialFor(group(EMeshGroupKind.SIDE), "c"));
    expect(grooves.color.equals(sidePreview.color)).toBe(true);
  });

  it("se rabat sur l'aperçu pour un motif inconnu, et sur la pièce sans zone recouverte", () => {
    const { result } = materials();
    const unknown = result.materialFor(group(EMeshGroupKind.PATTERN, { patternId: "x" }), "a");
    expect(unknown.name).toBe(EMeshGroupKind.PATTERN);
    const bare = result.materialFor(group(EMeshGroupKind.PATTERN, { patternId: "stries" }), "a");
    expect(bare.userData).toEqual({ materialId: "chene" });
    const preview = result.materialFor(group(EMeshGroupKind.PATTERN, { patternId: "stries" }), "c");
    expect(preview).not.toBeInstanceOf(MeshPhysicalMaterial);
  });

  it("libère les matériaux créés, leurs textures et son propre cache", () => {
    const base = new Texture<HTMLImageElement>();
    const load = vi.spyOn(TextureLoader.prototype, "load").mockImplementation(() => base);
    const own = createDocumentMaterials(DOCUMENT);
    const top = own.materialFor(group(EMeshGroupKind.BOTTOM), "b");
    const preview = own.materialFor(group(EMeshGroupKind.TOP), "c");
    load.mockRestore();
    const disposed = vi.fn();
    for (const target of [top, preview, base]) target.addEventListener("dispose", disposed);
    own.dispose();
    expect(disposed).toHaveBeenCalledTimes(3);
  });

  it("ne libère pas un cache fourni", () => {
    const textures = createTextureCache({ load: () => new Texture() });
    const dispose = vi.spyOn(textures, "dispose");
    const result = createDocumentMaterials(DOCUMENT, { textures });
    result.materialFor(group(EMeshGroupKind.TOP), "a");
    result.dispose();
    expect(dispose).not.toHaveBeenCalled();
  });
});
