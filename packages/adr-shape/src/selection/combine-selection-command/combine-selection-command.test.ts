import { describe, expect, it } from "vitest";

import { EBooleanOperation } from "../../boolean";
import { applyCommand } from "../../command";
import { createContour, createPolylinePath, createRectanglePath } from "../../create";
import {
  createDocument,
  createPart,
  EDimensionDrive,
  EDimensionKind,
  findPart,
  freePlacement,
  type IPart,
  type IShapeDocument,
  partWorldContour,
  validateDocument,
} from "../../document";
import { EShapeErrorCode } from "../../errors";
import { contourArea, pathBounds } from "../../measure";
import { dimensionDocument, sequentialIds, square } from "../../test-utils";
import { vec2 } from "../../vector";
import { createExtrusion, EEdgeFace, EEdgeProfileKind } from "../../volume";
import { ESelectionKind } from "../selection-kind";
import { combineSelectionCommand } from "./combine-selection-command";

const ROUND = { kind: EEdgeProfileKind.ROUNDED, radius: 1 } as const;

const select = (...ids: string[]) => ids.map((partId) => ({ kind: ESelectionKind.PART, partId }));

/**
 * Combine des pièces, et vérifie que l'annulation rend le document d'origine.
 *
 * @param document - Document.
 * @param ids - Pièces sélectionnées.
 * @param operation - Opération.
 * @returns Le document modifié.
 */
function combine(
  document: IShapeDocument,
  ids: readonly string[],
  operation: EBooleanOperation,
): IShapeDocument {
  const options = { createId: sequentialIds("n") };
  const command = combineSelectionCommand(document, select(...ids), operation, options);
  const { document: next, inverse } = applyCommand(document, command!);
  expect(applyCommand(next, inverse).document).toEqual(document);
  expect(validateDocument(next).filter(({ severity }) => severity === "error")).toEqual([]);
  return next;
}

/** Carré « a » du document des cotes (ancres `o0`…), et une pièce posée dessus. */
function withTool(tool: IPart): IShapeDocument {
  const document = dimensionDocument();
  const [base] = document.parts;
  return {
    ...document,
    parts: [
      {
        ...base!,
        volume: createExtrusion(4, [
          { id: "haut", faces: EEdgeFace.TOP, profile: ROUND, edgeRanges: ["bord"] },
          { id: "bas", faces: EEdgeFace.BOTTOM, profile: ROUND },
        ]),
        appearance: { zoneMaterials: {}, patterns: [] },
      },
      tool,
    ],
    dimensions: document.dimensions
      .filter(({ id }) => ["longueur", "bord", "largeur"].includes(id))
      .concat([
        {
          id: "coin",
          kind: EDimensionKind.RADIUS,
          at: { partId: "a", location: { anchorId: "o3", t: 0 } },
          offset: 2,
          drive: EDimensionDrive.NONE,
        },
        {
          id: "hauteur",
          kind: EDimensionKind.DISTANCE,
          from: { partId: "a", location: { anchorId: "o0", t: 0 } },
          to: { partId: "a", location: { anchorId: "o3", t: 0 } },
          offset: 2,
          drive: EDimensionDrive.NONE,
        },
      ]),
  };
}

const bar = (x: number, y: number, width: number, height: number): IPart =>
  createPart(
    createContour(createRectanglePath(vec2(0, 0), width, height, { createId: sequentialIds("t") })),
    { id: "t", name: "Barre", placement: freePlacement(vec2(x, y)) },
  );

describe("combineSelectionCommand", () => {
  it("réunit deux pièces dans le repère de celle du dessous, repères et cotes compris", () => {
    const document = withTool(bar(28, 2, 10, 1));
    const next = combine(document, ["t", "a"], EBooleanOperation.UNION);
    expect(next.parts.map(({ id, name }) => [id, name])).toEqual([["a", "Socle"]]);
    const part = findPart(next, "a");
    expect(contourArea(part.contour)).toBeCloseTo(96 + 8, 6);
    expect(pathBounds(partWorldContour(next, "a").outer)).toMatchObject({ minX: 20, maxX: 38 });
    expect(part.namedPoints.map(({ name }) => name)).toEqual(["début", "fin", "milieu"]);
    expect(part.edgeRanges).toHaveLength(1);
    expect(next.dimensions).toHaveLength(5);
  });

  it("retire une cote dont l'ancre n'existait déjà plus", () => {
    const document = withTool(bar(28, 2, 10, 1));
    const dangling = {
      id: "perdue",
      kind: EDimensionKind.RADIUS,
      at: { partId: "a", location: { anchorId: "zz", t: 0 } },
      offset: 2,
      drive: EDimensionDrive.NONE,
    };
    const broken = { ...document, dimensions: [dangling] };
    const command = combineSelectionCommand(broken, select("a", "t"), EBooleanOperation.UNION);
    expect(applyCommand(broken, command!).document.dimensions).toEqual([]);
  });

  it("retire les repères, les traitements et les cotes dont le bord disparaît", () => {
    const next = combine(withTool(bar(18, -2, 7, 20)), ["a", "t"], EBooleanOperation.SUBTRACT);
    const part = findPart(next, "a");
    expect(part.namedPoints.map(({ name }) => name)).toEqual(["fin", "milieu"]);
    expect(part.edgeRanges).toEqual([]);
    expect(part.volume).toMatchObject({ edges: [{ id: "bas" }] });
    expect(next.dimensions.map(({ id }) => id)).toEqual(["largeur"]);
  });

  it("fait une pièce de chaque morceau", () => {
    const next = combine(withTool(bar(23.5, -2, 3, 20)), ["a", "t"], EBooleanOperation.SUBTRACT);
    expect(next.parts.map(({ name }) => name)).toEqual(["Socle", "Socle (2)"]);
    const areas = next.parts.map(({ contour }) => contourArea(contour));
    expect(areas).toEqual([expect.closeTo(35, 6), expect.closeTo(35, 6)]);
  });

  it("garde la partie commune de trois pièces, l'outil tourné compris", () => {
    const tilted: IPart = {
      ...bar(28, 0, 10, 4),
      id: "u",
      placement: freePlacement(vec2(28, 0), Math.PI / 2),
    };
    const base = withTool(bar(20, 0, 30, 3));
    const document = { ...base, parts: [...base.parts, tilted] };
    const next = combine(document, ["a", "t", "u"], EBooleanOperation.INTERSECT);
    const { minX, maxX, maxY } = pathBounds(partWorldContour(next, "a").outer);
    expect(minX).toBeCloseTo(24, 6);
    expect(maxX).toBeCloseTo(28, 6);
    expect(maxY).toBeCloseTo(3, 6);
  });

  it("retire une plage dont les deux bouts ne sont plus sur le même tracé", () => {
    const points = [vec2(0, 0), vec2(30, 0), vec2(30, 30), vec2(20, 30), vec2(20, 10)];
    const outline = [...points, vec2(10, 10), vec2(10, 30), vec2(0, 30)];
    const u = createPart(
      createContour(createPolylinePath(outline, { createId: sequentialIds("u") })),
      {
        id: "a",
        edgeRanges: [
          { name: "flanc", start: { anchorId: "u1", t: 0.2 }, end: { anchorId: "u4", t: 0.5 } },
        ],
      },
    );
    const document = createDocument({ parts: [u, bar(0, 25, 30, 10)] });
    const next = combine(document, ["a", "t"], EBooleanOperation.UNION);
    expect(findPart(next, "a").contour.holes).toHaveLength(1);
    expect(findPart(next, "a").edgeRanges).toEqual([]);
  });

  it("garde les cotes qui visent une autre pièce, sauf vers une pièce absorbée", () => {
    const document = dimensionDocument();
    const ring = createPart(createContour(square("x", vec2(0, 0), 4)), {
      id: "x",
      placement: freePlacement(vec2(18, 8)),
    });
    const next = combine(
      { ...document, parts: [...document.parts, ring] },
      ["a", "x"],
      EBooleanOperation.UNION,
    );
    expect(next.dimensions).toHaveLength(6);
    const absorbed = combine(document, ["b", "a"], EBooleanOperation.UNION);
    expect(absorbed.dimensions.map(({ id }) => id)).not.toContain("écart");
  });

  it("refuse de ne rien laisser, et ignore une seule pièce ou une pièce verrouillée", () => {
    const document = withTool(bar(0, -20, 60, 60));
    const pair = select("a", "t");
    expect(() => combineSelectionCommand(document, pair, EBooleanOperation.SUBTRACT)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
    const anchor = { kind: ESelectionKind.ANCHOR, partId: "t", anchorId: "t0" };
    const single = [...select("a"), anchor];
    expect(combineSelectionCommand(document, single, EBooleanOperation.UNION)).toBeUndefined();
    const locked = {
      ...document,
      parts: document.parts.map((each) => ({ ...each, locked: true })),
    };
    expect(combineSelectionCommand(locked, pair, EBooleanOperation.UNION)).toBeUndefined();
  });
});
