import { describe, expect, it } from "vitest";

import { idGeneratorOf } from "../../id";
import { flattenPath } from "../../path";
import { dxfEntity, type DxfTestPair } from "../../test-utils";
import { splinePath } from "./spline-path";

const createId = () => idGeneratorOf({});

const points = (codes: readonly [number, number], list: readonly (readonly [number, number])[]) =>
  list.flatMap(([x, y]): DxfTestPair[] => [
    [codes[0], x],
    [codes[1], y],
  ]);

const spline = (
  degree: number,
  knots: readonly number[],
  controls: readonly (readonly [number, number])[],
  extra: readonly DxfTestPair[] = [],
) =>
  dxfEntity("SPLINE", [
    [71, degree],
    ...knots.map((knot): DxfTestPair => [40, knot]),
    ...extra,
    ...points([10, 20], controls),
  ]);

describe("splinePath", () => {
  it("convertit exactement un segment cubique bloqué", () => {
    const curve = splinePath(
      spline(
        3,
        [0, 0, 0, 0, 1, 1, 1, 1],
        [
          [0, 0],
          [10, 20],
          [30, 20],
          [40, 0],
        ],
      ),
      0.01,
      createId(),
    );
    expect(curve?.approximated).toBe(false);
    expect(curve?.path.closed).toBe(false);
    expect(
      curve?.path.anchors.map(({ position, handleIn, handleOut }) => ({
        position,
        handleIn,
        handleOut,
      })),
    ).toEqual([
      { position: { x: 0, y: 0 }, handleIn: { x: 0, y: 0 }, handleOut: { x: 10, y: 20 } },
      { position: { x: 40, y: 0 }, handleIn: { x: -10, y: 20 }, handleOut: { x: 0, y: 0 } },
    ]);
  });

  it("donne une ancre par nœud intérieur, au degré 3 par défaut", () => {
    const curve = splinePath(
      dxfEntity("SPLINE", [
        ...[0, 0, 0, 0, 1, 2, 2, 2, 2].map((knot): DxfTestPair => [40, knot]),
        ...points(
          [10, 20],
          [
            [0, 0],
            [10, 10],
            [20, 10],
            [30, 0],
            [40, -10],
          ],
        ),
      ]),
      0.01,
      createId(),
    );
    expect(curve?.path.anchors).toHaveLength(3);
    expect(curve?.path.anchors.at(-1)?.position).toEqual({ x: 40, y: -10 });
  });

  it("approche une spline rationnelle (arc de cercle) à la tolérance près", () => {
    const curve = splinePath(
      spline(
        2,
        [0, 0, 0, 1, 1, 2, 2, 2],
        [
          [50, 0],
          [50, 50],
          [0, 50],
          [-50, 50],
          [-50, 0],
        ],
        [1, Math.SQRT1_2, 1, Math.SQRT1_2, 1].map((weight): DxfTestPair => [41, weight]),
      ),
      0.01,
      createId(),
    );
    expect(curve?.approximated).toBe(true);
    for (const point of flattenPath(curve?.path ?? { anchors: [], closed: false }).points) {
      expect(Math.abs(Math.hypot(point.x, point.y) - 50)).toBeLessThan(0.01);
    }
  });

  it("approche une spline de degré supérieur à 3", () => {
    const curve = splinePath(
      spline(
        4,
        [0, 0, 0, 0, 0, 1, 1, 1, 1, 1],
        [
          [0, 0],
          [10, 10],
          [20, -10],
          [30, 10],
          [40, 0],
        ],
      ),
      0.01,
      createId(),
    );
    expect(curve?.approximated).toBe(true);
    expect(curve?.path.anchors[0]?.position).toEqual({ x: 0, y: 0 });
    expect(curve?.path.anchors.at(-1)?.position.x).toBeCloseTo(40, 9);
  });

  it("ajuste une spline sur ses points de passage, faute de points de contrôle", () => {
    const fit = points(
      [11, 21],
      [
        [0, 0],
        [10, 5],
        [20, 0],
      ],
    );
    const curve = splinePath(dxfEntity("SPLINE", [[71, 3], ...fit]), 0.01, createId());
    expect(curve?.approximated).toBe(true);
    expect(curve?.path.anchors[0]?.position).toEqual({ x: 0, y: 0 });
    expect(curve?.path.anchors.at(-1)?.position).toEqual({ x: 20, y: 0 });
  });

  it("ignore une spline inexploitable", () => {
    const controls: readonly (readonly [number, number])[] = [
      [0, 0],
      [10, 0],
    ];
    const cases = [
      spline(1, [0, 0, 1], controls),
      spline(1.5, [0, 0, 1, 1], controls),
      spline(1, [0, 1, 0, 1], controls),
      spline(1, [0, 0, 1, 1], controls, [[41, -1]]),
      spline(1, [0, 0, 0, 0], controls),
      dxfEntity("SPLINE", [
        [71, 1],
        [40, 0],
        [40, 0],
        [40, 1],
        [40, 1],
        [10, "x"],
        [20, 0],
        [10, 1],
        [20, 0],
      ]),
      dxfEntity("SPLINE", [
        [10, 0],
        [20, 0],
        [10, 1],
      ]),
      dxfEntity("SPLINE", [
        ...points(
          [11, 21],
          [
            [3, 3],
            [3, 3],
          ],
        ),
      ]),
      dxfEntity("SPLINE", [
        [11, 0],
        [21, 0],
        [11, 1],
      ]),
      dxfEntity("SPLINE", []),
    ];
    for (const entity of cases) expect(splinePath(entity, 0.01, createId())).toBeUndefined();
  });
});
