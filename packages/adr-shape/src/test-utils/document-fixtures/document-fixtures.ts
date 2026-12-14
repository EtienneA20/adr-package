import { createContour } from "../../create";
import {
  createDocument,
  createPart,
  EPlacementKind,
  freePlacement,
  type IShapeDocument,
} from "../../document";
import { vec2 } from "../../vector";
import { square } from "../contour-fixtures";

/**
 * Document de test à deux pièces : `a`, carré de 10 mm percé d'un trou (ancres `o0`…`o3`,
 * `h0`…`h3`), avec trois points nommés et une plage de bord ; `b`, carré de 5 mm (ancres
 * `p0`…`p3`) dont le point `début` est ancré sur le point `fin` de `a`.
 *
 * @returns Le document.
 * @internal
 */
export function twoPartDocument(): IShapeDocument {
  const a = createPart(
    createContour(square("o", vec2(0, 0), 10), [square("h", vec2(4, 4), 2, true)]),
    {
      id: "a",
      name: "Socle",
      namedPoints: [
        { name: "début", location: { anchorId: "o0", t: 0 } },
        { name: "fin", location: { anchorId: "o1", t: 0 } },
        { name: "milieu", location: { anchorId: "o1", t: 0.5 } },
      ],
      edgeRanges: [
        { name: "bord", start: { anchorId: "o0", t: 0.25 }, end: { anchorId: "o2", t: 0.5 } },
      ],
      placement: freePlacement(vec2(20, 0)),
      metadata: { couleur: "bleu" },
    },
  );
  const b = createPart(createContour(square("p", vec2(0, 0), 5)), {
    id: "b",
    name: "Bras",
    namedPoints: [{ name: "début", location: { anchorId: "p0", t: 0 } }],
    placement: {
      kind: EPlacementKind.ANCHORED,
      targetPartId: "a",
      targetPoint: "fin",
      point: "début",
      rotation: 0,
      mirrored: false,
    },
  });
  return createDocument({ parts: [a, b], metadata: { titre: "Essai" } });
}
