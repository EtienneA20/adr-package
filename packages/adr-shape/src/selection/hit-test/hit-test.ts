import { assertPositive, itemAt } from "../../assert";
import type { IShapeDocument } from "../../document";
import { EHandleSide } from "../../edit";
import { closestPoint } from "../../measure";
import type { IContour, IPathLocation, IPath } from "../../path";
import { flattenPath, resolveLocation } from "../../path";
import { windingNumber } from "../../polygon";
import { applyToPoint, invertMatrix } from "../../transform";
import { EPSILON } from "../../units";
import { type IVec2, vec2Add, vec2Distance, vec2Length } from "../../vector";
import { anchorLookup } from "../anchor-lookup";
import { editableParts, type IEditablePart } from "../editable-parts";
import { EMPTY_SELECTION } from "../empty-selection";
import { ESelectionKind } from "../selection-kind";
import type { Selection, SelectionItem } from "../selection-model";

/**
 * Élément atteint par un pointeur.
 *
 * @example
 * ```ts
 * const hit = hitTest(document, pointer, { tolerance: 6 / zoom });
 * if (hit) setSelection([hit.item]);
 * ```
 * @since 0.1.0
 */
export interface IHit {
  /** Élément atteint. */
  readonly item: SelectionItem;
  /** Position sur le tracé, pour un segment (insertion d'ancre au double-clic). */
  readonly location?: IPathLocation;
  /** Point atteint dans le document (mm) : poignée, ancre, point du segment ou pointeur. */
  readonly point: IVec2;
}

/**
 * Options de `hitTest`.
 *
 * @example
 * ```ts
 * const options: IHitTestOptions = { tolerance: 6 / zoom, selection, kinds: [ESelectionKind.PART] };
 * ```
 * @since 0.1.0
 */
export interface IHitTestOptions {
  /** Rayon d'atteinte (mm) : en général un rayon en pixels divisé par le zoom. */
  readonly tolerance: number;
  /** Sélection courante : seules les poignées des ancres sélectionnées sont atteignables. */
  readonly selection?: Selection;
  /** Types atteignables (défaut : tous), selon l'outil actif. */
  readonly kinds?: readonly ESelectionKind[];
}

/** Élément candidat et sa distance au pointeur. */
interface ICandidate {
  /** Élément. */
  readonly hit: IHit;
  /** Distance au pointeur (mm). */
  readonly distance: number;
}

/**
 * Tracés d'un contour : extérieur puis trous.
 *
 * @param contour - Contour.
 * @returns Les tracés.
 */
function pathsOf(contour: IContour): readonly IPath[] {
  return [contour.outer, ...contour.holes];
}

/**
 * Poignées non nulles des ancres sélectionnées d'une pièce (ancre ou une de ses poignées).
 *
 * @param editable - Pièce et matrice.
 * @param point - Pointeur.
 * @param selection - Sélection courante.
 * @returns Les candidats.
 */
function handleCandidates(
  { part, matrix }: IEditablePart,
  point: IVec2,
  selection: Selection,
): ICandidate[] {
  const anchorIds = new Set(
    selection.flatMap((item) =>
      item.partId === part.id &&
      (item.kind === ESelectionKind.ANCHOR || item.kind === ESelectionKind.HANDLE)
        ? [item.anchorId]
        : [],
    ),
  );
  return [...anchorIds].flatMap((anchorId) => {
    const anchor = anchorLookup(part, anchorId)?.anchor;
    if (!anchor) return [];
    return [EHandleSide.IN, EHandleSide.OUT].flatMap((side) => {
      const handle = side === EHandleSide.IN ? anchor.handleIn : anchor.handleOut;
      if (vec2Length(handle) < EPSILON) return [];
      const world = applyToPoint(matrix, vec2Add(anchor.position, handle));
      const item = { kind: ESelectionKind.HANDLE, partId: part.id, anchorId, side } as const;
      return [{ hit: { item, point: world }, distance: vec2Distance(world, point) }];
    });
  });
}

/**
 * Ancres d'une pièce.
 *
 * @param editable - Pièce et matrice.
 * @param point - Pointeur.
 * @returns Les candidats.
 */
function anchorCandidates({ part, matrix }: IEditablePart, point: IVec2): ICandidate[] {
  return pathsOf(part.contour).flatMap((path) =>
    path.anchors.map((anchor) => {
      const world = applyToPoint(matrix, anchor.position);
      const item = { kind: ESelectionKind.ANCHOR, partId: part.id, anchorId: anchor.id } as const;
      return { hit: { item, point: world }, distance: vec2Distance(world, point) };
    }),
  );
}

/**
 * Point le plus proche de chaque tracé d'une pièce. Les placements sont des isométries : la
 * distance se mesure dans le repère de la pièce.
 *
 * @param editable - Pièce et matrice.
 * @param point - Pointeur.
 * @returns Les candidats.
 */
function segmentCandidates({ part, matrix }: IEditablePart, point: IVec2): ICandidate[] {
  const local = applyToPoint(invertMatrix(matrix), point);
  return pathsOf(part.contour).map((path) => {
    const closest = closestPoint(path, local);
    const { index } = resolveLocation(path, closest.location);
    const anchorId = itemAt(path.anchors, index).id;
    const item = { kind: ESelectionKind.SEGMENT, partId: part.id, anchorId } as const;
    const hit = { item, location: closest.location, point: applyToPoint(matrix, closest.point) };
    return { hit, distance: closest.distance };
  });
}

/**
 * Candidat le plus proche dans le rayon d'atteinte ; à distance égale, le premier (pièce du
 * dessus).
 *
 * @param candidates - Candidats.
 * @param tolerance - Rayon d'atteinte.
 * @returns L'élément atteint, ou `undefined`.
 */
function nearest(candidates: readonly ICandidate[], tolerance: number): IHit | undefined {
  let best: ICandidate | undefined;
  for (const candidate of candidates) {
    if (candidate.distance <= tolerance && (!best || candidate.distance < best.distance)) {
      best = candidate;
    }
  }
  return best?.hit;
}

/**
 * Pièce du dessus qui contient le pointeur (hors trous) ou dont le bord est dans le rayon
 * d'atteinte.
 *
 * @param parts - Pièces, de la plus haute à la plus basse.
 * @param point - Pointeur.
 * @param tolerance - Rayon d'atteinte.
 * @returns L'élément atteint, ou `undefined`.
 */
function partHit(
  parts: readonly IEditablePart[],
  point: IVec2,
  tolerance: number,
): IHit | undefined {
  const found = parts.find(({ part, matrix }) => {
    const local = applyToPoint(invertMatrix(matrix), point);
    const inside = (path: IPath): boolean => windingNumber(local, flattenPath(path).points) !== 0;
    const { outer, holes } = part.contour;
    if (inside(outer) && !holes.some(inside)) return true;
    return pathsOf(part.contour).some((path) => closestPoint(path, local).distance <= tolerance);
  });
  return found && { item: { kind: ESelectionKind.PART, partId: found.part.id }, point };
}

/**
 * Élément sous le pointeur, dans l'ordre de priorité : poignée des ancres sélectionnées,
 * ancre, segment, puis pièce (intérieur hors trous, ou bord dans le rayon d'atteinte). Dans
 * chaque niveau, le plus proche l'emporte ; à égalité, la pièce du dessus (la dernière du
 * document). Les pièces verrouillées ne sont jamais atteintes.
 *
 * @param document - Document.
 * @param point - Pointeur dans le document (mm).
 * @param options - Rayon d'atteinte, sélection courante et types atteignables.
 * @returns L'élément atteint, ou `undefined`.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si le rayon n'est pas strictement positif ;
 * voir aussi `resolvePlacements`.
 * @example
 * ```ts
 * const hit = hitTest(document, pointer, { tolerance: 6 / zoom, selection });
 * ```
 * @since 0.1.0
 */
export function hitTest(
  document: IShapeDocument,
  point: IVec2,
  options: IHitTestOptions,
): IHit | undefined {
  assertPositive(options.tolerance, "tolerance");
  const kinds = new Set(options.kinds ?? Object.values(ESelectionKind));
  const parts = editableParts(document);
  const selection = options.selection ?? EMPTY_SELECTION;
  const levels = [
    [ESelectionKind.HANDLE, (p: IEditablePart) => handleCandidates(p, point, selection)],
    [ESelectionKind.ANCHOR, (p: IEditablePart) => anchorCandidates(p, point)],
    [ESelectionKind.SEGMENT, (p: IEditablePart) => segmentCandidates(p, point)],
  ] as const;
  for (const [kind, candidates] of levels) {
    const hit = kinds.has(kind) ? nearest(parts.flatMap(candidates), options.tolerance) : undefined;
    if (hit) return hit;
  }
  return kinds.has(ESelectionKind.PART) ? partHit(parts, point, options.tolerance) : undefined;
}
