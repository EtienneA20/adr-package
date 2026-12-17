import { describe, expect, it, vi } from "vitest";

import { idGeneratorOf } from "../../id";
import type { IPath } from "../../path";
import { dxfEntity, type DxfTestPair } from "../../test-utils";
import { EDxfImportWarningCode } from "../dxf-import-warning-code";
import { entityPath, type IEntityContext } from "./entity-path";

const context = () => ({
  tolerance: 0.001,
  createId: idGeneratorOf({}),
  warn: vi.fn<IEntityContext["warn"]>(),
});

const sweepOf = (path: IPath | undefined) =>
  path?.anchors.reduce((sum, { arc }) => sum + (arc?.sweepAngle ?? 0), 0);

const read = (type: string, pairs: readonly DxfTestPair[], ctx = context()) =>
  entityPath(dxfEntity(type, pairs), ctx);

const codesOf = (ctx: ReturnType<typeof context>) => ctx.warn.mock.calls.map(([code]) => code);

describe("entityPath", () => {
  it("lit un segment, en ignorant la normale (coordonnées du repère général)", () => {
    const path = read("LINE", [
      [10, 1],
      [20, 2],
      [11, 4],
      [21, 6],
      [230, -1],
    ]);
    expect(path?.closed).toBe(false);
    expect(path?.anchors.map(({ position }) => position)).toEqual([
      { x: 1, y: 2 },
      { x: 4, y: 6 },
    ]);
  });

  it("lit un arc dans le sens trigonométrique, en passant par 0°, ou un tour complet", () => {
    const quarter = read("ARC", [
      [40, 10],
      [50, 0],
      [51, 90],
    ]);
    expect(sweepOf(quarter)).toBeCloseTo(Math.PI / 2, 12);
    expect(quarter?.anchors.at(-1)?.position.y).toBeCloseTo(10, 12);
    const wrapped = read("ARC", [
      [40, 10],
      [50, 350],
      [51, 10],
    ]);
    expect(sweepOf(wrapped)).toBeCloseTo((20 * Math.PI) / 180, 12);
    const full = read("ARC", [
      [40, 10],
      [50, 30],
      [51, 30],
    ]);
    expect(sweepOf(full)).toBeCloseTo(2 * Math.PI, 9);
  });

  it("retourne en x un arc de normale −z (repère de l'objet)", () => {
    const path = read("ARC", [
      [10, 5],
      [20, 0],
      [40, 10],
      [50, 0],
      [51, 90],
      [230, -1],
    ]);
    expect(path?.anchors[0]?.position).toEqual({ x: -15, y: 0 });
    expect(path?.anchors.at(-1)?.position.x).toBeCloseTo(-5, 12);
    expect(sweepOf(path)).toBeCloseTo(-Math.PI / 2, 12);
  });

  it("lit un cercle et des polylignes fermées", () => {
    expect(read("CIRCLE", [[40, 3]])?.closed).toBe(true);
    const square = [
      [10, 0],
      [20, 0],
      [10, 10],
      [20, 0],
      [10, 10],
      [20, 10],
      [10, 0],
      [20, 10],
    ] as const;
    const lw = read("LWPOLYLINE", [[70, 1], ...square]);
    expect(lw?.closed).toBe(true);
    expect(lw?.anchors).toHaveLength(4);
    const vertices = [0, 2, 4, 6].map((index) =>
      dxfEntity("VERTEX", [square[index] ?? [10, 0], square[index + 1] ?? [20, 0]]),
    );
    const polyline = entityPath(dxfEntity("POLYLINE", [[70, 1]], vertices), context());
    expect(polyline?.anchors.map(({ position }) => position)).toEqual(
      lw?.anchors.map(({ position }) => position),
    );
  });

  it("signale les approximations des ellipses et des splines, pas celles des cercles", () => {
    const ctx = context();
    read(
      "ELLIPSE",
      [
        [11, 10],
        [40, 0.5],
      ],
      ctx,
    );
    read(
      "ELLIPSE",
      [
        [11, 10],
        [40, 1],
      ],
      ctx,
    );
    read(
      "SPLINE",
      [
        [11, 0],
        [21, 0],
        [11, 10],
        [21, 5],
        [11, 20],
        [21, 0],
      ],
      ctx,
    );
    read(
      "SPLINE",
      [
        [71, 1],
        [40, 0],
        [40, 0],
        [40, 1],
        [40, 1],
        [10, 0],
        [20, 0],
        [10, 5],
        [20, 0],
      ],
      ctx,
    );
    expect(codesOf(ctx)).toEqual([
      EDxfImportWarningCode.ELLIPSE_APPROXIMATED,
      EDxfImportWarningCode.SPLINE_APPROXIMATED,
    ]);
  });

  it("ignore avec un avertissement les blocs, les entités non géométriques, hors plan ou dégénérées", () => {
    const ctx = context();
    expect(read("INSERT", [], ctx)).toBeUndefined();
    expect(read("TEXT", [], ctx)).toBeUndefined();
    expect(
      read(
        "CIRCLE",
        [
          [40, 3],
          [210, 1],
          [230, 0],
        ],
        ctx,
      ),
    ).toBeUndefined();
    expect(
      read(
        "CIRCLE",
        [
          [40, 3],
          [220, 1],
          [230, 0],
        ],
        ctx,
      ),
    ).toBeUndefined();
    expect(read("LINE", [[5, "1F"]], ctx)).toBeUndefined();
    expect(read("ARC", [[40, 0]], ctx)).toBeUndefined();
    expect(read("CIRCLE", [[40, -1]], ctx)).toBeUndefined();
    expect(read("POLYLINE", [[70, 64]], ctx)).toBeUndefined();
    expect(
      read(
        "LWPOLYLINE",
        [
          [10, 1],
          [20, 1],
        ],
        ctx,
      ),
    ).toBeUndefined();
    expect(codesOf(ctx)[0]).toBe(EDxfImportWarningCode.BLOCK_IGNORED);
    expect(
      codesOf(ctx)
        .slice(1)
        .every((code) => code === EDxfImportWarningCode.UNSUPPORTED_ENTITY),
    ).toBe(true);
    expect(ctx.warn.mock.calls.map(([, message]) => message)).toEqual(
      expect.arrayContaining([
        "Entité TEXT non prise en charge, ignorée.",
        "Entité hors du plan XY, ignorée.",
        "Entité LINE #1F incomplète ou dégénérée, ignorée.",
        "Maillage POLYLINE ignoré.",
      ]),
    );
  });
});
