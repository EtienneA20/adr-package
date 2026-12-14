import { describe, expect, it } from "vitest";

import { findPart } from "../../document";
import { twoPartDocument } from "../../test-utils";
import { partSchema } from "./part-schema";

describe("partSchema", () => {
  const document = twoPartDocument();
  const a = findPart(document, "a");
  const b = findPart(document, "b");

  it("accepte des pièces au placement libre ou ancré", () => {
    expect(partSchema.parse(a)).toEqual(a);
    expect(partSchema.parse(b)).toEqual(b);
  });

  it("refuse des noms de repères répétés", () => {
    const result = partSchema.safeParse({
      ...a,
      namedPoints: [...a.namedPoints, a.namedPoints[0]],
      edgeRanges: [...a.edgeRanges, a.edgeRanges[0]],
    });
    expect(result.error?.issues.map(({ path }) => path.join("."))).toEqual([
      "namedPoints.3.name",
      "edgeRanges.1.name",
    ]);
  });

  it("refuse un repère posé sur une ancre absente", () => {
    const result = partSchema.safeParse({
      ...a,
      namedPoints: [{ name: "x", location: { anchorId: "z", t: 0 } }],
      edgeRanges: [{ name: "y", start: { anchorId: "o0", t: 0 }, end: { anchorId: "w", t: 1 } }],
    });
    expect(result.error?.issues.map(({ path, message }) => [path.join("."), message])).toEqual([
      ["namedPoints.0.location.anchorId", "Aucune ancre « z » dans le contour."],
      ["edgeRanges.0.end.anchorId", "Aucune ancre « w » dans le contour."],
    ]);
  });

  it("refuse une position hors de [0, 1] ou un placement inconnu", () => {
    const outside = { ...a, namedPoints: [{ name: "x", location: { anchorId: "o0", t: 2 } }] };
    expect(partSchema.safeParse(outside).success).toBe(false);
    expect(partSchema.safeParse({ ...a, placement: { kind: "orbit" } }).success).toBe(false);
  });
});
