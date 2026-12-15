import { describe, expect, it } from "vitest";

import { EDimensionDrive, EDimensionKind, type Dimension } from "../../document";
import { EShapeErrorCode } from "../../errors";
import type { IPathLocation } from "../../path";
import { remapDimensions } from "./dimension-remap";

const base = { offset: 3, drive: EDimensionDrive.NONE };
const at = (partId: string, anchorId: string, t: number) => ({
  partId,
  location: { anchorId, t },
});
/** Report fictif : tout ce qui est sur « o1 » passe sur « n ». */
const remap = (location: IPathLocation) =>
  location.anchorId === "o1" ? { anchorId: "n", t: location.t } : location;

describe("remapDimensions", () => {
  it("reporte les positions sur le contour de la pièce modifiée et rend les versions d'avant", () => {
    const distance: Dimension = {
      ...base,
      id: "d",
      kind: EDimensionKind.DISTANCE,
      from: at("a", "o0", 0),
      to: at("a", "o1", 0.5),
    };
    const radius: Dimension = {
      ...base,
      id: "r",
      kind: EDimensionKind.RADIUS,
      at: at("a", "o1", 0),
    };
    const { dimensions, changed } = remapDimensions([distance, radius], "a", remap);
    expect(dimensions).toEqual([
      { ...distance, to: at("a", "n", 0.5) },
      { ...radius, at: at("a", "n", 0) },
    ]);
    expect(changed).toEqual([distance, radius]);
  });

  it("garde tels quels les points nommés, les autres pièces et les cotes sans position", () => {
    const dimensions: Dimension[] = [
      {
        ...base,
        id: "d",
        kind: EDimensionKind.DISTANCE,
        from: { partId: "a", namedPoint: "fin" },
        to: at("b", "o1", 0),
      },
      { ...base, id: "r", kind: EDimensionKind.RADIUS, at: at("a", "o0", 0.5) },
      { ...base, id: "e", kind: EDimensionKind.EDGE_LENGTH, partId: "a", edgeRange: "bord" },
    ];
    const result = remapDimensions(dimensions, "a", remap);
    expect(result.changed).toEqual([]);
    result.dimensions.forEach((dimension, index) => {
      expect(dimension).toBe(dimensions[index]);
    });
  });

  it("lève INVALID_ARGUMENT si une position n'a pas de report", () => {
    const radius: Dimension = {
      ...base,
      id: "r",
      kind: EDimensionKind.RADIUS,
      at: at("a", "o1", 0),
    };
    expect(() => remapDimensions([radius], "a", () => undefined)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
