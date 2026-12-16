import { describe, expect, it } from "vitest";

import { dxfEntity } from "../../test-utils";
import { lwpolylineVertices, polylineVertices } from "./polyline-vertices";

describe("lwpolylineVertices", () => {
  it("lit les sommets, leur ordonnée et leur renflement dans l'ordre des groupes", () => {
    const entity = dxfEntity("LWPOLYLINE", [
      [20, 99],
      [42, 9],
      [90, 3],
      [10, 0],
      [20, 0],
      [42, 0.5],
      [10, 10],
      [20, "x"],
      [10, 10],
      [20, 10],
    ]);
    expect(lwpolylineVertices(entity)).toEqual([
      { position: { x: 0, y: 0 }, bulge: 0.5 },
      { position: { x: 10, y: 0 }, bulge: 0 },
      { position: { x: 10, y: 10 }, bulge: 0 },
    ]);
  });
});

describe("polylineVertices", () => {
  it("lit les VERTEX sans les points de contrôle du cadre d'une polyligne lissée", () => {
    const entity = dxfEntity(
      "POLYLINE",
      [[70, 1]],
      [
        dxfEntity("VERTEX", [
          [10, 0],
          [20, 0],
          [42, 1],
        ]),
        dxfEntity("VERTEX", [
          [10, 5],
          [20, 5],
          [70, 16],
        ]),
        dxfEntity("VERTEX", [
          [10, 10],
          [20, 0],
          [70, 8],
        ]),
      ],
    );
    expect(polylineVertices(entity)).toEqual([
      { position: { x: 0, y: 0 }, bulge: 1 },
      { position: { x: 10, y: 0 }, bulge: 0 },
    ]);
  });
});
