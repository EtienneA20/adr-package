import { expect, test } from "vitest";

import { importDxf } from "@etiennea20/adr-shape";

import { type DxfTestPair, dxfText } from "../../test-utils";

/**
 * Dessin de 5 000 entités : 1 000 cellules sur 10 calques, chacune un rectangle de quatre
 * `LINE` (à chaîner) percé d'un `CIRCLE` (trou à imbriquer).
 *
 * @returns Le texte DXF.
 */
function benchDrawing(): string {
  const entities: (readonly [string, readonly DxfTestPair[]])[] = [];
  for (let cell = 0; cell < 1000; cell += 1) {
    const layer: DxfTestPair = [8, `P${String(cell % 10)}`];
    const x = (cell % 40) * 10;
    const y = Math.floor(cell / 40) * 10;
    const corners = [
      [x, y],
      [x + 8, y],
      [x + 8, y + 6],
      [x, y + 6],
    ] as const;
    corners.forEach(([x1, y1], index) => {
      const [x2, y2] = corners[(index + 1) % 4] ?? corners[0];
      entities.push(["LINE", [layer, [10, x1], [20, y1], [11, x2], [21, y2]]]);
    });
    entities.push(["CIRCLE", [layer, [10, x + 4], [20, y + 3], [40, 2]]]);
  }
  return dxfText(entities, 4);
}

/**
 * Contour unique de 5 000 `LINE` dans le désordre et de sens alternés, comme l'export d'un
 * logiciel de FAO : éprouve le chaînage des extrémités.
 *
 * @returns Le texte DXF.
 */
function benchRing(): string {
  const count = 5000;
  const point = (index: number): readonly [number, number] => {
    const angle = (2 * Math.PI * index) / count;
    return [100 * Math.cos(angle), 100 * Math.sin(angle)];
  };
  const entities: (readonly [string, readonly DxfTestPair[]])[] = [];
  for (let step = 0; step < count; step += 1) {
    const index = (step * 7919) % count;
    const [from, to] =
      index % 2 === 0 ? [point(index + 1), point(index)] : [point(index), point(index + 1)];
    entities.push([
      "LINE",
      [
        [10, from[0]],
        [20, from[1]],
        [11, to[0]],
        [21, to[1]],
      ],
    ]);
  }
  return dxfText(entities, 4);
}

const drawing = benchDrawing();
const ring = benchRing();

// Budget de docs/api/phase-6.md (§ 8), mesuré sur une machine de développement.
test("importDxf, 5 000 entités sur 10 calques : moins de 100 ms en moyenne", async ({ bench }) => {
  const result = await bench("importDxf, 5 000 entités sur 10 calques", () => {
    importDxf(drawing);
  }).run();
  expect(result.latency.mean).toBeLessThan(100);
});

test("importDxf, contour unique de 5 000 LINE dans le désordre : moins de 100 ms en moyenne", async ({
  bench,
}) => {
  const result = await bench("importDxf, contour unique de 5 000 LINE", () => {
    importDxf(ring);
  }).run();
  expect(result.latency.mean).toBeLessThan(100);
});
