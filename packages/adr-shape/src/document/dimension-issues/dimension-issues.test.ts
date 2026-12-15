import { describe, expect, it } from "vitest";

import { createContour } from "../../create";
import { EAxis } from "../../edit";
import { square } from "../../test-utils";
import { vec2 } from "../../vector";
import { createPart } from "../create-part";
import { type Dimension, EDimensionDrive, EDimensionKind } from "../dimension-model";
import { dimensionIssues } from "./dimension-issues";

const part = createPart(createContour(square("o", vec2(0, 0), 10)), {
  id: "a",
  namedPoints: [{ name: "coin", location: { anchorId: "o0", t: 0 } }],
  edgeRanges: [{ name: "bord", start: { anchorId: "o0", t: 0 }, end: { anchorId: "o1", t: 1 } }],
});
const base = { offset: 5, drive: EDimensionDrive.NONE };

describe("dimensionIssues", () => {
  it("ne signale rien pour des cotes dont toutes les cibles existent", () => {
    const dimensions: Dimension[] = [
      {
        ...base,
        id: "d",
        kind: EDimensionKind.DISTANCE,
        from: { partId: "a", location: { anchorId: "o0", t: 0 } },
        to: { partId: "a", namedPoint: "coin" },
      },
      { ...base, id: "e", kind: EDimensionKind.EDGE_LENGTH, partId: "a", edgeRange: "bord" },
      { ...base, id: "x", kind: EDimensionKind.EXTENT, partId: "a", axis: EAxis.X },
      { ...base, id: "r", kind: EDimensionKind.RADIUS, at: { partId: "a", namedPoint: "coin" } },
    ];
    expect(dimensionIssues(dimensions, [part])).toEqual([]);
  });

  it("signale chaque ancre, point, plage ou pièce absente avec sa cote", () => {
    const dimensions: Dimension[] = [
      {
        ...base,
        id: "d",
        kind: EDimensionKind.DISTANCE,
        from: { partId: "a", location: { anchorId: "z", t: 0 } },
        to: { partId: "a", namedPoint: "perdu" },
      },
      { ...base, id: "e", kind: EDimensionKind.EDGE_LENGTH, partId: "a", edgeRange: "aucune" },
      { ...base, id: "x", kind: EDimensionKind.EXTENT, partId: "b", axis: EAxis.Y },
      {
        ...base,
        id: "r",
        kind: EDimensionKind.RADIUS,
        at: { partId: "a", location: { anchorId: "o1", t: 0.5 } },
      },
    ];
    const issues = dimensionIssues(dimensions, [part]);
    expect(issues.map(({ dimensionId, partId }) => `${dimensionId}:${partId}`)).toEqual([
      "d:a",
      "d:a",
      "e:a",
      "x:b",
    ]);
    expect(issues.map(({ message }) => message)).toEqual([
      "La cote « d » vise l'ancre absente « z ».",
      "La cote « d » vise le point nommé absent « perdu ».",
      "La cote « e » vise la plage de bord absente « aucune ».",
      "La cote « x » vise la pièce absente « b ».",
    ]);
    expect(
      issues.every(
        ({ code, severity }) => code === "unknown-dimension-target" && severity === "error",
      ),
    ).toBe(true);
  });
});
