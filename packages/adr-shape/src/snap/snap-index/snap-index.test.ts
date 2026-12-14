import { describe, expect, it } from "vitest";

import { createContour } from "../../create";
import { createDocument, createPart, freePlacement } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { square, twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { ESnapKind } from "../snap-kind";
import { createSnapIndex } from "./snap-index";

/** Cibles d'un type, en texte court (« pièce:ancre@x,y »). */
function describeTargets(index: ReturnType<typeof createSnapIndex>, kind: ESnapKind): string[] {
  return index.targets
    .filter((target) => target.kind === kind)
    .map((target) => {
      const label = target.name ?? target.anchorId ?? "";
      return `${target.partId}:${label}@${String(target.position.x)},${String(target.position.y)}`;
    });
}

describe("createSnapIndex", () => {
  it("indexe ancres, milieux et points nommés de toutes les pièces placées", () => {
    const index = createSnapIndex(twoPartDocument());
    expect(index.targets).toHaveLength(28);
    expect(describeTargets(index, ESnapKind.ANCHOR)).toContain("b:p2@35,5");
    expect(describeTargets(index, ESnapKind.MIDPOINT)).toContain("a:o0@25,0");
    expect(describeTargets(index, ESnapKind.MIDPOINT)).toContain("a:h0@25,6");
    expect(describeTargets(index, ESnapKind.NAMED_POINT)).toEqual([
      "a:début@20,0",
      "a:fin@30,0",
      "a:milieu@30,5",
      "b:début@30,0",
    ]);
    expect(index.grid).toEqual({ spacing: 10, subdivisions: 10 });
  });

  it("exclut les ancres déplacées, les milieux et les points nommés qu'elles entraînent", () => {
    const index = createSnapIndex(twoPartDocument(), {
      exclude: [{ partId: "a", anchorId: "o1" }],
    });
    expect(describeTargets(index, ESnapKind.ANCHOR)).not.toContain("a:o1@30,0");
    expect(describeTargets(index, ESnapKind.MIDPOINT).filter((t) => t.startsWith("a:o"))).toEqual([
      "a:o2@25,10",
      "a:o3@20,5",
    ]);
    // « fin » est sur o1, « milieu » sur le segment o1 → o2 ; « début » (o0, t = 0) reste.
    expect(describeTargets(index, ESnapKind.NAMED_POINT)).toEqual(["a:début@20,0", "b:début@30,0"]);
  });

  it("exclut un point nommé posé sur un segment dont l'ancre d'arrivée est déplacée", () => {
    // Segment droit à poignées nulles : t = 0,25 tombe à 0,625 mm (paramètre non uniforme).
    const part = createPart(createContour(square("q", vec2(0, 0), 4)), {
      id: "q",
      namedPoints: [{ name: "quart", location: { anchorId: "q0", t: 0.25 } }],
    });
    const document = createDocument({ parts: [part] });
    expect(describeTargets(createSnapIndex(document), ESnapKind.NAMED_POINT)).toEqual([
      "q:quart@0.625,0",
    ]);
    const index = createSnapIndex(document, { exclude: [{ partId: "q", anchorId: "q1" }] });
    expect(describeTargets(index, ESnapKind.NAMED_POINT)).toEqual([]);
  });

  it("ignore un point nommé dont l'ancre n'existe pas", () => {
    const part = createPart(createContour(square("q", vec2(0, 0), 4)), {
      namedPoints: [{ name: "perdu", location: { anchorId: "zz", t: 0 } }],
      placement: freePlacement(vec2(1, 1)),
    });
    expect(
      describeTargets(createSnapIndex(createDocument({ parts: [part] })), ESnapKind.NAMED_POINT),
    ).toEqual([]);
  });

  it("ne donne pas de milieu après la dernière ancre d'un tracé ouvert", () => {
    const outer = { ...square("q", vec2(0, 0), 4), closed: false };
    const part = {
      ...createPart(createContour(square("q", vec2(0, 0), 4)), { id: "q" }),
      contour: { outer, holes: [] },
    };
    const index = createSnapIndex(createDocument({ parts: [part] }));
    expect(describeTargets(index, ESnapKind.MIDPOINT)).toEqual([
      "q:q0@2,0",
      "q:q1@4,2",
      "q:q2@2,4",
    ]);
  });

  it("lève ANCHOR_NOT_FOUND si un ancrage vise une ancre absente", () => {
    const document = twoPartDocument();
    const [a, b] = document.parts;
    const broken = {
      ...document,
      parts: [{ ...a!, namedPoints: [{ name: "fin", location: { anchorId: "zz", t: 0 } }] }, b!],
    };
    expect(() => createSnapIndex(broken)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.ANCHOR_NOT_FOUND }),
    );
  });
});
