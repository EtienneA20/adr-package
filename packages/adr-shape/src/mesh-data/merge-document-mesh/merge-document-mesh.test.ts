import { describe, expect, it } from "vitest";

import { boxMesh } from "../../test-utils";
import { IDENTITY_MATRIX, translationMatrix } from "../../transform";
import { analyzeMesh } from "../analyze-mesh";
import { mergeDocumentMesh } from "./merge-document-mesh";

describe("mergeDocumentMesh", () => {
  it("place et concatène les pièces, zones rattachées à leur pièce", () => {
    const merged = mergeDocumentMesh({
      parts: [
        { partId: "a", mesh: boxMesh(), matrix: IDENTITY_MATRIX },
        { partId: "b", mesh: boxMesh(), matrix: translationMatrix(5, 0) },
      ],
      issues: [],
    });
    expect(merged.positions.length).toBe(2 * 24 * 3);
    expect(merged.indices[36]).toBe(24);
    expect(merged.groups).toEqual([
      { kind: "top", start: 0, count: 6, partId: "a" },
      { kind: "side", start: 6, count: 30, partId: "a" },
      { kind: "top", start: 36, count: 6, partId: "b" },
      { kind: "side", start: 42, count: 30, partId: "b" },
    ]);
    const report = analyzeMesh(merged);
    expect(report.volume).toBeCloseTo(2, 5);
    expect(report.bounds.max.x).toBe(6);
  });

  it("rend un maillage vide sans pièce", () => {
    expect(mergeDocumentMesh({ parts: [], issues: [] }).indices).toHaveLength(0);
  });
});
