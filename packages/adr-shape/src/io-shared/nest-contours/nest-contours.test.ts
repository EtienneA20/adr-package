import { describe, expect, it } from "vitest";

import { square } from "../../test-utils";
import { vec2 } from "../../vector";
import { nestContours } from "./nest-contours";

describe("nestContours", () => {
  it("fait d'un tracé contenu un trou, et d'un tracé contenu dans un trou un extérieur", () => {
    const paths = [
      square("c", vec2(4, 4), 2),
      square("a", vec2(0, 0), 10),
      square("b", vec2(2, 2), 6),
      square("d", vec2(20, 0), 5),
    ];
    expect(nestContours(paths)).toEqual([
      { outer: 0, holes: [] },
      { outer: 1, holes: [2] },
      { outer: 3, holes: [] },
    ]);
  });

  it("range plusieurs trous sous le plus petit tracé qui les contient", () => {
    const paths = [
      square("a", vec2(0, 0), 20),
      square("h", vec2(12, 2), 3),
      square("g", vec2(2, 2), 3),
    ];
    expect(nestContours(paths)).toEqual([{ outer: 0, holes: [1, 2] }]);
  });

  it("ne range pas dans un tracé un autre dont la boîte déborde", () => {
    const paths = [square("a", vec2(0, 0), 10), square("b", vec2(8, 8), 4)];
    expect(nestContours(paths)).toEqual([
      { outer: 0, holes: [] },
      { outer: 1, holes: [] },
    ]);
  });

  it("garde séparés deux tracés de même aire superposés et écarte une aire nulle", () => {
    const flat = square("z", vec2(0, 0), 0);
    expect(nestContours([square("a", vec2(0, 0), 5), square("b", vec2(0, 0), 5), flat])).toEqual([
      { outer: 0, holes: [] },
      { outer: 1, holes: [] },
    ]);
  });

  it("teste l'inclusion d'un tracé dans la boîte mais hors de la forme", () => {
    const triangle = {
      anchors: square("t", vec2(0, 0), 10).anchors.slice(0, 3),
      closed: true,
    };
    // Le carré (7, 1) – (9, 3) est sous la diagonale du triangle (0,0) (10,0) (10,10).
    const inside = square("i", vec2(7, 1), 2);
    // Le carré (1, 7) – (2, 8) est dans la boîte du triangle, au-dessus de sa diagonale.
    const outside = square("o", vec2(1, 7), 1);
    expect(nestContours([triangle, inside, outside])).toEqual([
      { outer: 0, holes: [1] },
      { outer: 2, holes: [] },
    ]);
  });

  it("trouve le plus petit conteneur parmi des grands tracés et des petits", () => {
    // Beaucoup de petits tracés rendent la grille fine : « a » et « b » y couvrent trop de cases.
    const tiles = Array.from({ length: 400 }, (_, i) =>
      square(`t${String(i)}`, vec2(200 + (i % 20) * 10, Math.floor(i / 20) * 10), 8),
    );
    const paths = [
      square("a", vec2(0, 0), 190),
      square("b", vec2(5, 5), 180),
      square("c", vec2(10, 10), 12),
      square("d", vec2(12, 12), 2),
      square("e", vec2(100, 100), 2),
      ...tiles,
    ];
    const nested = nestContours(paths);
    expect(nested).toContainEqual({ outer: 0, holes: [1] });
    expect(nested).toContainEqual({ outer: 2, holes: [3] });
    expect(nested).toContainEqual({ outer: 4, holes: [] });
    expect(nested).toHaveLength(403);
  });
});
