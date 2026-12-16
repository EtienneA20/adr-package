import { describe, expect, it } from "vitest";

import { idGeneratorOf } from "../../id";
import { signedArea } from "../../measure";
import { flattenPath } from "../../path";
import { dxfEntity, type DxfTestPair } from "../../test-utils";
import { ellipsePath } from "./ellipse-path";

const ellipse = (pairs: readonly DxfTestPair[]) =>
  ellipsePath(
    dxfEntity("ELLIPSE", [[10, 5], [20, 5], [11, 10], [21, 0], ...pairs]),
    0.01,
    idGeneratorOf({}),
  );

describe("ellipsePath", () => {
  it("lit un cercle complet avec ses origines d'arc", () => {
    const curve = ellipse([[40, 1]]);
    expect(curve?.approximated).toBe(false);
    expect(curve?.path.closed).toBe(true);
    expect(
      curve?.path.anchors.every(
        ({ arc }) => arc?.radius !== undefined && Math.abs(arc.radius - 10) < 1e-9,
      ),
    ).toBe(true);
  });

  it("approche une ellipse complète, parcourue dans le sens trigonométrique", () => {
    const curve = ellipse([
      [40, 0.5],
      [41, 0],
      [42, 2 * Math.PI],
    ]);
    expect(curve?.approximated).toBe(true);
    const path = curve?.path ?? { anchors: [], closed: true };
    expect(path.anchors.some(({ arc }) => arc)).toBe(false);
    expect(signedArea(path)).toBeCloseTo(Math.PI * 10 * 5, 1);
    for (const { x, y } of flattenPath(path).points) {
      expect(Math.abs(Math.hypot((x - 5) / 10, (y - 5) / 5) - 1)).toBeLessThan(0.003);
    }
  });

  it("lit un arc d'ellipse ouvert, de son paramètre de départ à celui d'arrivée", () => {
    const path = ellipse([
      [40, 0.5],
      [41, 0],
      [42, Math.PI],
    ])?.path;
    expect(path?.closed).toBe(false);
    expect(path?.anchors[0]?.position).toEqual({ x: 15, y: 5 });
    expect(path?.anchors.at(-1)?.position.x).toBeCloseTo(-5, 9);
    expect(path?.anchors.at(-1)?.position.y).toBeCloseTo(5, 9);
  });

  it("ramène le balayage dans un tour et lit deux paramètres égaux comme une ellipse complète", () => {
    const wrapped = ellipse([
      [40, 0.5],
      [41, (3 * Math.PI) / 2],
      [42, 0],
    ])?.path;
    expect(wrapped?.anchors.at(-1)?.position.x).toBeCloseTo(15, 9);
    expect(
      ellipse([
        [40, 0.5],
        [41, 1],
        [42, 1],
      ])?.path.closed,
    ).toBe(true);
  });

  it("parcourt l'ellipse dans le sens horaire pour une normale vers −z", () => {
    const path = ellipse([
      [40, 0.5],
      [41, 0],
      [42, Math.PI / 2],
      [230, -1],
    ])?.path;
    expect(path?.anchors.at(-1)?.position.x).toBeCloseTo(5, 9);
    expect(path?.anchors.at(-1)?.position.y).toBeCloseTo(0, 9);
  });

  it("ignore une ellipse dégénérée", () => {
    expect(ellipsePath(dxfEntity("ELLIPSE", [[40, 0.5]]), 0.01, idGeneratorOf({}))).toBeUndefined();
    expect(ellipse([[40, 0]])).toBeUndefined();
    expect(ellipse([[40, 2]])).toBeUndefined();
  });
});
