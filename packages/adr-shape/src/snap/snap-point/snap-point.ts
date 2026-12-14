import { assertArgument } from "../../assert";
import type { IGridSettings } from "../../document";
import { vec2, vec2Distance, vec2Dot, vec2Sub, type IVec2 } from "../../vector";
import type { ISnapIndex } from "../snap-index";
import { DEFAULT_SNAP_KINDS, ESnapKind } from "../snap-kind";
import type { ISnapOptions } from "../snap-options";
import type { ISnapGuide, ISnapResult } from "../snap-result";
import type { ISnapTarget } from "../snap-target";

/** Pas d'angle par défaut : 15°. */
const DEFAULT_ANGLE_STEP = Math.PI / 12;

/** Types qui visent un point précis (prioritaires sur les aimantations par axe). */
const POINT_KINDS: ReadonlySet<ESnapKind> = new Set([
  ESnapKind.ANCHOR,
  ESnapKind.NAMED_POINT,
  ESnapKind.MIDPOINT,
]);

/** Cibles qui servent de référence d'alignement. */
const ALIGNMENT_SOURCES: ReadonlySet<ESnapKind> = new Set([
  ESnapKind.ANCHOR,
  ESnapKind.NAMED_POINT,
]);

type Axis = "x" | "y";

/** Aimantation par axe en cours de construction. */
interface IAxisState {
  readonly x?: number;
  readonly y?: number;
  readonly kinds: readonly ESnapKind[];
  readonly alignments: readonly ISnapTarget[];
  /** Origine du geste, si la direction d'angle a été appliquée. */
  readonly angleOrigin?: IVec2;
}

/** Données communes aux aimantations par axe. */
interface IAxisContext {
  readonly point: IVec2;
  readonly index: ISnapIndex;
  readonly radius: number;
  readonly grid: IGridSettings;
  readonly angleStep: number;
  readonly origin?: IVec2;
}

/**
 * Cible du type `kind` la plus proche de `point`, dans le rayon.
 *
 * @param targets - Cibles de l'index.
 * @param kind - Type cherché.
 * @param point - Point à aimanter.
 * @param radius - Rayon d'aimantation (mm).
 * @returns La cible, ou `undefined` si aucune n'est à portée.
 */
function nearestTarget(
  targets: readonly ISnapTarget[],
  kind: ESnapKind,
  point: IVec2,
  radius: number,
): ISnapTarget | undefined {
  let best: ISnapTarget | undefined;
  let bestDistance = radius;
  for (const target of targets) {
    const distance = vec2Distance(target.position, point);
    if (target.kind === kind && distance <= bestDistance) {
      best = target;
      bestDistance = distance;
    }
  }
  return best;
}

/**
 * Point d'alignement le plus proche sur un axe (même abscisse ou même ordonnée).
 *
 * @param context - Point, index et rayon.
 * @param axis - Axe aligné (`x` : même abscisse).
 * @returns Le point de référence, ou `undefined`.
 */
function nearestAlignment(context: IAxisContext, axis: Axis): ISnapTarget | undefined {
  let best: ISnapTarget | undefined;
  let bestGap = context.radius;
  for (const target of context.index.targets) {
    const gap = Math.abs(target.position[axis] - context.point[axis]);
    if (ALIGNMENT_SOURCES.has(target.kind) && gap <= bestGap) {
      best = target;
      bestGap = gap;
    }
  }
  return best;
}

/**
 * Aligne chaque axe encore libre sur un point du document.
 *
 * @param state - Aimantation en cours.
 * @param context - Point, index et réglages.
 * @returns L'aimantation complétée.
 */
function alignmentSnap(state: IAxisState, context: IAxisContext): IAxisState {
  const alignments = [...state.alignments];
  const values: { x?: number; y?: number } = {};
  for (const axis of ["x", "y"] as const) {
    const target = state[axis] === undefined ? nearestAlignment(context, axis) : undefined;
    if (target) {
      values[axis] = target.position[axis];
      alignments.push(target);
    }
  }
  if (alignments.length === state.alignments.length) return state;
  return { ...state, ...values, alignments, kinds: [...state.kinds, ESnapKind.ALIGNMENT] };
}

/**
 * Pose chaque axe encore libre sur la ligne de grille la plus proche (subdivisions comprises).
 *
 * @param state - Aimantation en cours.
 * @param context - Point, index et réglages.
 * @returns L'aimantation complétée.
 */
function gridSnap(state: IAxisState, context: IAxisContext): IAxisState {
  const step = context.grid.spacing / context.grid.subdivisions;
  const values: { x?: number; y?: number } = {};
  for (const axis of ["x", "y"] as const) {
    const line = Math.round(context.point[axis] / step) * step;
    if (state[axis] === undefined && Math.abs(line - context.point[axis]) <= context.radius) {
      values[axis] = line;
    }
  }
  if (values.x === undefined && values.y === undefined) return state;
  return { ...state, ...values, kinds: [...state.kinds, ESnapKind.GRID] };
}

/**
 * Projette le point sur la direction permise la plus proche depuis l'origine du geste.
 *
 * @param state - Aimantation en cours.
 * @param context - Point, index et réglages.
 * @returns L'aimantation complétée.
 */
function angleSnap(state: IAxisState, context: IAxisContext): IAxisState {
  const { origin, point } = context;
  if (!origin || state.x !== undefined || state.y !== undefined) return state;
  const offset = vec2Sub(point, origin);
  const angle = Math.round(Math.atan2(offset.y, offset.x) / context.angleStep) * context.angleStep;
  const direction = vec2(Math.cos(angle), Math.sin(angle));
  const along = vec2Dot(offset, direction);
  const projected = vec2(origin.x + direction.x * along, origin.y + direction.y * along);
  if (vec2Distance(projected, point) > context.radius) return state;
  return {
    ...state,
    x: projected.x,
    y: projected.y,
    angleOrigin: origin,
    kinds: [...state.kinds, ESnapKind.ANGLE],
  };
}

const AXIS_SNAPS: Partial<
  Record<ESnapKind, (state: IAxisState, context: IAxisContext) => IAxisState>
> = {
  [ESnapKind.ALIGNMENT]: alignmentSnap,
  [ESnapKind.ANGLE]: angleSnap,
  [ESnapKind.GRID]: gridSnap,
};

/**
 * Résultat d'une aimantation par axe (traits d'alignement et de direction).
 *
 * @param state - Aimantation terminée.
 * @param context - Point, index et réglages.
 * @returns Le résultat de `snapPoint`.
 */
function axisResult(state: IAxisState, context: IAxisContext): ISnapResult {
  const point = vec2(state.x ?? context.point.x, state.y ?? context.point.y);
  const guides: ISnapGuide[] = state.alignments.map((target) => ({
    kind: ESnapKind.ALIGNMENT,
    from: target.position,
    to: point,
  }));
  if (state.angleOrigin) guides.push({ kind: ESnapKind.ANGLE, from: state.angleOrigin, to: point });
  return { point, kinds: state.kinds, targets: state.alignments, guides };
}

/**
 * Vérifie les réglages numériques.
 *
 * @param options - Réglages reçus.
 */
function assertOptions(options: ISnapOptions): void {
  const { radius, angleStep = DEFAULT_ANGLE_STEP } = options;
  assertArgument(Number.isFinite(radius) && radius >= 0, "radius", radius, "un nombre positif");
  assertArgument(
    Number.isFinite(angleStep) && angleStep > 0,
    "angleStep",
    angleStep,
    "un angle strictement positif",
  );
}

/**
 * Aimante un point (position du pointeur dans le repère du document).
 *
 * Une **cible ponctuelle** à portée (ancre, point nommé, milieu de segment) l'emporte : la
 * plus proche du premier type actif qui en a une. Sinon, les aimantations **par axe** se
 * combinent dans l'ordre de `kinds` : alignement sur l'abscisse ou l'ordonnée d'une ancre ou
 * d'un point nommé, direction multiple de `angleStep` depuis `origin` (seulement si aucun axe
 * n'est encore pris), lignes de la grille. Chaque axe est pris au plus une fois. L'ordre de
 * `kinds` départage donc les cibles ponctuelles entre elles, puis les aimantations par axe.
 *
 * @param point - Point à aimanter (mm).
 * @param index - Cibles et grille (`createSnapIndex`).
 * @param options - Rayon, types actifs, grille, pas d'angle et origine du geste.
 * @returns Le point aimanté, les types appliqués, les cibles retenues et les traits d'aide.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si `radius` est négatif ou non fini, ou si
 * `angleStep` n'est pas strictement positif.
 * @example
 * ```ts
 * const index = createSnapIndex(document, { exclude: dragged });
 * const { point, guides } = snapPoint(pointer, index, { radius: 8 / zoom, origin: dragStart });
 * ```
 * @since 0.1.0
 */
export function snapPoint(point: IVec2, index: ISnapIndex, options: ISnapOptions): ISnapResult {
  assertOptions(options);
  const kinds = options.kinds ?? DEFAULT_SNAP_KINDS;
  for (const kind of kinds.filter((candidate) => POINT_KINDS.has(candidate))) {
    const target = nearestTarget(index.targets, kind, point, options.radius);
    if (target) {
      const guide = { kind, from: target.position, to: target.position };
      return { point: target.position, kinds: [kind], targets: [target], guides: [guide] };
    }
  }
  const context: IAxisContext = {
    point,
    index,
    radius: options.radius,
    grid: options.grid ?? index.grid,
    angleStep: options.angleStep ?? DEFAULT_ANGLE_STEP,
    ...(options.origin ? { origin: options.origin } : {}),
  };
  let state: IAxisState = { kinds: [], alignments: [] };
  for (const kind of kinds) {
    const snap = AXIS_SNAPS[kind];
    if (snap) state = snap(state, context);
  }
  return axisResult(state, context);
}
