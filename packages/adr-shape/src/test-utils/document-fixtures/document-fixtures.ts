import { createCirclePath, createContour } from "../../create";
import {
  createDocument,
  createPart,
  type Dimension,
  EDimensionDrive,
  EDimensionKind,
  EPlacementKind,
  freePlacement,
  type IShapeDocument,
} from "../../document";
import { EAxis } from "../../edit";
import { vec2 } from "../../vector";
import { square } from "../contour-fixtures";
import { sequentialIds } from "../path-arbitraries";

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

/** Cotes de {@link dimensionDocument}. */
const DIMENSIONS: readonly Dimension[] = [
  {
    id: "longueur",
    kind: EDimensionKind.DISTANCE,
    from: { partId: "a", namedPoint: "début" },
    to: { partId: "a", namedPoint: "fin" },
    offset: -5,
    drive: EDimensionDrive.SCALE,
  },
  {
    id: "écart",
    kind: EDimensionKind.DISTANCE,
    from: { partId: "a", location: { anchorId: "o0", t: 0 } },
    to: { partId: "b", location: { anchorId: "p2", t: 0 } },
    axis: EAxis.X,
    offset: 3,
    drive: EDimensionDrive.MOVE,
  },
  {
    id: "jeu",
    kind: EDimensionKind.DISTANCE,
    from: { partId: "a", location: { anchorId: "o1", t: 0 } },
    to: { partId: "c", location: { anchorId: "c0", t: 0 } },
    offset: 0,
    drive: EDimensionDrive.MOVE,
  },
  {
    id: "bord",
    kind: EDimensionKind.EDGE_LENGTH,
    partId: "a",
    edgeRange: "bord",
    offset: 2,
    drive: EDimensionDrive.SCALE,
  },
  {
    id: "largeur",
    kind: EDimensionKind.EXTENT,
    partId: "a",
    axis: EAxis.X,
    offset: 4,
    drive: EDimensionDrive.SCALE,
  },
  {
    id: "rayon",
    kind: EDimensionKind.RADIUS,
    at: { partId: "c", location: { anchorId: "c0", t: 0.5 } },
    offset: 2,
    drive: EDimensionDrive.NONE,
  },
];

/**
 * Document de test des cotes : celui de {@link twoPartDocument}, plus `c`, cercle de rayon
 * 5 mm (ancres `c0`… avec origines d'arc) placé librement en (100, 0), et six cotes :
 * `longueur` (10, SCALE), `écart` (projection X de `a/o0` à `b/p2` : 15, MOVE), `jeu` (de
 * `a/o1` à `c/c0` : 75, MOVE), `bord` (plage, SCALE), `largeur` (10, SCALE) et `rayon` (5).
 *
 * @returns Le document.
 * @internal
 */
export function dimensionDocument(): IShapeDocument {
  const base = twoPartDocument();
  const circle = createPart(
    createContour(createCirclePath(vec2(0, 0), 5, { createId: sequentialIds("c") })),
    { id: "c", name: "Rondelle", placement: freePlacement(vec2(100, 0)) },
  );
  return createDocument({ ...base, parts: [...base.parts, circle], dimensions: DIMENSIONS });
}
