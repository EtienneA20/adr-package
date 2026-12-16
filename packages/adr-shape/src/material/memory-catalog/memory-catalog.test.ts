import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { createMaterial } from "../create-material";
import { createMemoryCatalog } from "./memory-catalog";

const OAK = createMaterial({ id: "chene", name: "Chêne", color: "#b08a5a" });
const WALNUT = createMaterial({ id: "noyer", name: "Noyer", color: "#6b4a32" });
const BRASS = createMaterial({ id: "laiton", name: "Laiton", color: "#c9a24a" });

const catalog = createMemoryCatalog([OAK, WALNUT, BRASS], {
  thumbnails: { chene: "chene.webp" },
  tags: { chene: ["Bois", "clair"], noyer: ["bois", "foncé"], laiton: ["métal"] },
});

describe("createMemoryCatalog", () => {
  it("liste tous les matériaux dans l'ordre, avec vignette, couleur et étiquettes", async () => {
    const page = await catalog.list();
    expect(page.total).toBe(3);
    expect(page.items[0]).toEqual({
      id: "chene",
      name: "Chêne",
      color: "#b08a5a",
      tags: ["Bois", "clair"],
      thumbnail: "chene.webp",
    });
    expect(page.items[2]).toEqual({
      id: "laiton",
      name: "Laiton",
      color: "#c9a24a",
      tags: ["métal"],
    });
  });

  it("cherche sans casse ni accents dans le nom et les étiquettes", async () => {
    expect((await catalog.list({ text: "CHENE" })).items.map(({ id }) => id)).toEqual(["chene"]);
    expect((await catalog.list({ text: "fonce" })).items.map(({ id }) => id)).toEqual(["noyer"]);
    expect((await catalog.list({ text: "verre" })).total).toBe(0);
  });

  it("exige toutes les étiquettes demandées", async () => {
    expect((await catalog.list({ tags: ["bois"] })).total).toBe(2);
    expect((await catalog.list({ tags: ["bois", "Clair"] })).items.map(({ id }) => id)).toEqual([
      "chene",
    ]);
  });

  it("pagine en gardant le total de la requête", async () => {
    const page = await catalog.list({ offset: 1, limit: 1 });
    expect(page).toMatchObject({ total: 3, items: [{ id: "noyer" }] });
    expect((await catalog.list({ offset: 2 })).items.map(({ id }) => id)).toEqual(["laiton"]);
  });

  it("refuse une page invalide", async () => {
    await expect(catalog.list({ offset: -1 })).rejects.toMatchObject({
      code: EShapeErrorCode.INVALID_ARGUMENT,
    });
    await expect(catalog.list({ limit: 1.5 })).rejects.toMatchObject({
      code: EShapeErrorCode.INVALID_ARGUMENT,
    });
  });

  it("charge un matériau, ou rejette un identifiant inconnu", async () => {
    await expect(catalog.load("noyer")).resolves.toBe(WALNUT);
    await expect(catalog.load("ebene")).rejects.toMatchObject({
      code: EShapeErrorCode.MATERIAL_NOT_FOUND,
    });
  });

  it("refuse deux matériaux de même identifiant", () => {
    expect(() => createMemoryCatalog([OAK, OAK])).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.DUPLICATE_ID }),
    );
  });

  it("fonctionne sans options", async () => {
    expect((await createMemoryCatalog([BRASS]).list()).items[0]?.tags).toEqual([]);
  });
});
