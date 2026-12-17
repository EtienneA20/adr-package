import { describe, expect, it } from "vitest";

import {
  createMaterial,
  createSurfacePattern,
  EMaterialFinish,
  ESurfaceZone,
} from "../../material";
import { materialSchema, partAppearanceSchema } from "./material-schema";

const WALNUT = createMaterial({
  id: "noyer",
  name: "Noyer",
  color: "#6b4a32",
  maps: { color: "noyer.webp", normal: "noyer-n.webp" },
  tint: { color: "#321", intensity: 0.4 },
  finish: EMaterialFinish.SATIN,
  metadata: { essence: "noyer" },
});

describe("materialSchema", () => {
  it("accepte un matériau créé par createMaterial", () => {
    expect(materialSchema.parse(WALNUT)).toEqual(WALNUT);
  });

  it.each([
    ["color", { color: "brun" }],
    ["roughness", { roughness: 2 }],
    ["tint.intensity", { tint: { color: "#000", intensity: -1 } }],
    ["textureSize", { textureSize: 0 }],
    ["finish", { finish: "mirror" }],
  ])("refuse une valeur invalide (%s)", (path, values) => {
    const result = materialSchema.safeParse({ ...WALNUT, ...values });
    expect(result.error?.issues[0]?.path.join(".")).toBe(path);
  });
});

describe("partAppearanceSchema", () => {
  const pattern = createSurfacePattern({
    id: "stries",
    edgeRanges: ["dos"],
    zones: [ESurfaceZone.SIDE],
    step: 2,
    normalMap: "strie.webp",
    materialId: "laiton",
  });
  const appearance = {
    materialId: "noyer",
    zoneMaterials: { [ESurfaceZone.PROFILE]: "noyer-poli" },
    patterns: [pattern],
  };

  it("accepte une apparence complète, ou vide", () => {
    expect(partAppearanceSchema.parse(appearance)).toEqual(appearance);
    expect(partAppearanceSchema.parse({ zoneMaterials: {}, patterns: [] })).toEqual({
      zoneMaterials: {},
      patterns: [],
    });
  });

  it("refuse des zones vides, répétées ou réservées, et des motifs de même identifiant", () => {
    const parse = (patterns: readonly unknown[]) =>
      partAppearanceSchema.safeParse({ ...appearance, patterns }).success;
    expect(parse([{ ...pattern, zones: [] }])).toBe(false);
    expect(parse([{ ...pattern, zones: ["side", "side"] }])).toBe(false);
    expect(parse([{ ...pattern, zones: ["profile"] }])).toBe(false);
    expect(parse([pattern, pattern])).toBe(false);
    expect(parse([{ ...pattern, step: 0 }])).toBe(false);
  });

  it("refuse une zone inconnue dans les matériaux par zone", () => {
    const result = partAppearanceSchema.safeParse({
      ...appearance,
      zoneMaterials: { dos: "noyer" },
    });
    expect(result.success).toBe(false);
  });
});
