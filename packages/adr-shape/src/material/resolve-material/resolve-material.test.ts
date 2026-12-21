import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createMaterial } from "../create-material";
import { parseHexColor } from "../hex-color";
import { EMaterialFinish } from "../material-finish";
import { resolveMaterial } from "./resolve-material";

describe("resolveMaterial", () => {
  it("garde la couleur sans teinte, normalisée en #rrggbb", () => {
    const resolved = resolveMaterial(
      createMaterial({ id: "a", color: "#F80", maps: { color: "c.webp" } }),
    );
    expect(resolved).toMatchObject({
      color: "#ff8800",
      maps: { color: "c.webp" },
      textureSize: 100,
    });
  });

  it("n'altère pas la couleur d'une teinte d'intensité nulle ou blanche", () => {
    const base = { id: "a", color: "#806040" };
    expect(
      resolveMaterial(createMaterial({ ...base, tint: { color: "#000", intensity: 0 } })).color,
    ).toBe("#806040");
    expect(
      resolveMaterial(createMaterial({ ...base, tint: { color: "#fff", intensity: 1 } })).color,
    ).toBe("#806040");
  });

  it("donne la couleur de la teinte pleine sur une base blanche", () => {
    const material = createMaterial({
      id: "a",
      color: "#fff",
      tint: { color: "#7a4a2a", intensity: 1 },
    });
    expect(resolveMaterial(material).color).toBe("#7a4a2a");
  });

  it("assombrit chaque composante, d'autant plus que la teinte est intense", async () => {
    await fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 0xffffff }),
        fc.integer({ min: 0, max: 0xffffff }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        (base, tint, intensity) => {
          const hex = (value: number): string => `#${value.toString(16).padStart(6, "0")}`;
          const color = (k: number): readonly number[] =>
            parseHexColor(
              resolveMaterial(
                createMaterial({
                  id: "a",
                  color: hex(base),
                  tint: { color: hex(tint), intensity: k },
                }),
              ).color,
            );
          const light = color(intensity / 2);
          const dark = color(intensity);
          parseHexColor(hex(base)).forEach((value, index) => {
            expect(light[index]).toBeLessThanOrEqual(value + 1e-9);
            expect(dark[index]).toBeLessThanOrEqual((light[index] ?? 0) + 1 / 255 + 1e-9);
          });
        },
      ),
    );
  });

  it("traduit chaque finition en rugosité et vernis", () => {
    const material = (finish: EMaterialFinish, roughness: number) =>
      resolveMaterial(createMaterial({ id: "a", finish, roughness }));
    expect(material(EMaterialFinish.MATTE, 0.2)).toMatchObject({ roughness: 0.7, clearcoat: 0 });
    expect(material(EMaterialFinish.MATTE, 0.9)).toMatchObject({ roughness: 0.9 });
    expect(material(EMaterialFinish.SATIN, 0.2)).toMatchObject({
      roughness: 0.2,
      clearcoat: 0.6,
      clearcoatRoughness: 0.35,
    });
    expect(material(EMaterialFinish.GLOSS, 0.4)).toMatchObject({
      roughness: 0.4,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    });
  });
});
