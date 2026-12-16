import { createAnchor, createArcPath, createCirclePath, createPath } from "../../create";
import { transformPath } from "../../edit";
import type { IPath } from "../../path";
import { scalingMatrix } from "../../transform";
import { degreesToRadians, EPSILON } from "../../units";
import { vec2, vec2Distance } from "../../vector";
import type { IDxfCurve } from "../dxf-curve";
import { EDxfImportWarningCode } from "../dxf-import-warning-code";
import type { IDxfEntity } from "../dxf-reader";
import { dxfLabel, dxfNumber } from "../dxf-values";
import { ellipsePath } from "../ellipse-path";
import { polylinePath } from "../polyline-path";
import { lwpolylineVertices, polylineVertices } from "../polyline-vertices";
import { splinePath } from "../spline-path";

/**
 * Contexte de lecture des entités : tolérance (dans l'unité du fichier), identifiants et
 * collecte des avertissements.
 *
 * @internal
 */
export interface IEntityContext {
  readonly tolerance: number;
  readonly createId: () => string;
  readonly warn: (code: EDxfImportWarningCode, message: string, entity: IDxfEntity) => void;
}

/** Lecteur d'un type d'entité. */
type EntityReader = (entity: IDxfEntity, context: IEntityContext) => IDxfCurve | undefined;

/** Drapeaux d'une POLYLINE. */
const POLYLINE_FLAGS = { CLOSED: 1, POLYGON_MESH: 16, POLYFACE_MESH: 64 } as const;

/**
 * Courbe exacte (aucune approximation signalée), si le tracé existe.
 *
 * @param path - Tracé.
 * @returns La courbe.
 */
function exact(path: IPath | undefined): IDxfCurve | undefined {
  return path === undefined ? undefined : { path, approximated: false };
}

/**
 * Lit un segment LINE (repère général).
 *
 * @param entity - Entité.
 * @param context - Contexte de lecture.
 * @returns La courbe, ou `undefined` pour un segment de longueur nulle.
 */
function readLine(entity: IDxfEntity, context: IEntityContext): IDxfCurve | undefined {
  const { pairs } = entity;
  const { createId } = context;
  const from = vec2(dxfNumber(pairs, 10), dxfNumber(pairs, 20));
  const to = vec2(dxfNumber(pairs, 11), dxfNumber(pairs, 21));
  if (vec2Distance(from, to) <= EPSILON) return undefined;
  const anchors = [createAnchor(from, { createId }), createAnchor(to, { createId })];
  return exact(createPath(anchors, false));
}

/**
 * Lit un arc ARC, de l'angle de départ (groupe 50) à l'angle d'arrivée (51) dans le sens
 * trigonométrique, en degrés ; deux angles égaux donnent un tour complet.
 *
 * @param entity - Entité.
 * @param context - Contexte de lecture.
 * @returns La courbe, ou `undefined` pour un rayon nul.
 */
function readArc(entity: IDxfEntity, context: IEntityContext): IDxfCurve | undefined {
  const { pairs } = entity;
  const radius = dxfNumber(pairs, 40);
  if (!(radius > 0)) return undefined;
  const start = dxfNumber(pairs, 50);
  const sweep = (((dxfNumber(pairs, 51) - start) % 360) + 360) % 360 || 360;
  const arc = {
    center: vec2(dxfNumber(pairs, 10), dxfNumber(pairs, 20)),
    radius,
    startAngle: degreesToRadians(start),
    sweepAngle: degreesToRadians(sweep),
  };
  return exact(createArcPath(arc, context));
}

/**
 * Lit un cercle CIRCLE.
 *
 * @param entity - Entité.
 * @param context - Contexte de lecture.
 * @returns La courbe fermée, ou `undefined` pour un rayon nul.
 */
function readCircle(entity: IDxfEntity, context: IEntityContext): IDxfCurve | undefined {
  const { pairs } = entity;
  const radius = dxfNumber(pairs, 40);
  if (!(radius > 0)) return undefined;
  const center = vec2(dxfNumber(pairs, 10), dxfNumber(pairs, 20));
  return exact(createCirclePath(center, radius, context));
}

/**
 * Lit une polyligne LWPOLYLINE (groupe 70, bit 1 : fermée).
 *
 * @param entity - Entité.
 * @param context - Contexte de lecture.
 * @returns La courbe, ou `undefined` sous deux sommets distincts.
 */
function readLwpolyline(entity: IDxfEntity, context: IEntityContext): IDxfCurve | undefined {
  const closed = (dxfNumber(entity.pairs, 70) & POLYLINE_FLAGS.CLOSED) !== 0;
  return exact(
    polylinePath(lwpolylineVertices(entity), closed, context.tolerance, context.createId),
  );
}

/**
 * Lit une polyligne POLYLINE (R12) ; un maillage (polygones ou faces) est ignoré avec un
 * avertissement.
 *
 * @param entity - Entité et ses sommets.
 * @param context - Contexte de lecture.
 * @returns La courbe, ou `undefined` pour un maillage ou sous deux sommets distincts.
 */
function readPolyline(entity: IDxfEntity, context: IEntityContext): IDxfCurve | undefined {
  const flags = dxfNumber(entity.pairs, 70);
  if ((flags & (POLYLINE_FLAGS.POLYGON_MESH | POLYLINE_FLAGS.POLYFACE_MESH)) !== 0) {
    context.warn(EDxfImportWarningCode.UNSUPPORTED_ENTITY, "Maillage POLYLINE ignoré.", entity);
    return undefined;
  }
  const closed = (flags & POLYLINE_FLAGS.CLOSED) !== 0;
  return exact(polylinePath(polylineVertices(entity), closed, context.tolerance, context.createId));
}

/**
 * Lit une spline SPLINE (repère général).
 *
 * @param entity - Entité.
 * @param context - Contexte de lecture.
 * @returns La courbe, ou `undefined` pour une spline inexploitable.
 */
function readSpline(entity: IDxfEntity, context: IEntityContext): IDxfCurve | undefined {
  return splinePath(entity, context.tolerance, context.createId);
}

/**
 * Lit une ellipse ELLIPSE (repère général, sens donné par sa normale).
 *
 * @param entity - Entité.
 * @param context - Contexte de lecture.
 * @returns La courbe, ou `undefined` pour une ellipse dégénérée.
 */
function readEllipse(entity: IDxfEntity, context: IEntityContext): IDxfCurve | undefined {
  return ellipsePath(entity, context.tolerance, context.createId);
}

/**
 * Lecteurs des entités géométriques, et si leurs coordonnées sont dans le repère de l'objet
 * (OCS) plutôt que dans le repère général.
 */
const READERS: ReadonlyMap<string, readonly [EntityReader, boolean]> = new Map([
  ["LINE", [readLine, false]],
  ["ARC", [readArc, true]],
  ["CIRCLE", [readCircle, true]],
  ["LWPOLYLINE", [readLwpolyline, true]],
  ["POLYLINE", [readPolyline, true]],
  ["SPLINE", [readSpline, false]],
  ["ELLIPSE", [readEllipse, false]],
]);

/** Avertissements des approximations, par type d'entité. */
const APPROXIMATIONS: ReadonlyMap<string, readonly [EDxfImportWarningCode, string]> = new Map([
  [
    "ELLIPSE",
    [EDxfImportWarningCode.ELLIPSE_APPROXIMATED, "Ellipse approchée par des courbes de Bézier."],
  ],
  [
    "SPLINE",
    [
      EDxfImportWarningCode.SPLINE_APPROXIMATED,
      "Spline rationnelle, de degré supérieur à 3 ou définie par ses points de passage : approchée.",
    ],
  ],
]);

/**
 * Sens de la normale d'une entité (groupes 210 à 230, +z par défaut) : `1` ou `-1` selon
 * qu'elle pointe vers +z ou −z, `0` si l'entité n'est pas dans le plan XY.
 *
 * @param entity - Entité.
 * @returns Le sens.
 */
function normalSide(entity: IDxfEntity): -1 | 0 | 1 {
  const { pairs } = entity;
  if (Math.abs(dxfNumber(pairs, 210)) > EPSILON || Math.abs(dxfNumber(pairs, 220)) > EPSILON) {
    return 0;
  }
  return dxfNumber(pairs, 230, 1) < 0 ? -1 : 1;
}

/**
 * Signale une entité sans lecteur : bloc ou entité non géométrique.
 *
 * @param entity - Entité.
 * @param context - Contexte de lecture.
 */
function warnUnread(entity: IDxfEntity, context: IEntityContext): void {
  if (entity.type === "INSERT") {
    const message = "Bloc ignoré : exploser les blocs avant l'export.";
    context.warn(EDxfImportWarningCode.BLOCK_IGNORED, message, entity);
  } else {
    const message = `Entité ${entity.type} non prise en charge, ignorée.`;
    context.warn(EDxfImportWarningCode.UNSUPPORTED_ENTITY, message, entity);
  }
}

/**
 * Courbe lue d'une entité géométrique, ou avertissement si elle est hors plan ou dégénérée.
 *
 * @param entity - Entité.
 * @param read - Lecteur de son type.
 * @param context - Contexte de lecture.
 * @returns La courbe, ou `undefined`.
 */
function readCurve(
  entity: IDxfEntity,
  read: EntityReader,
  context: IEntityContext,
): IDxfCurve | undefined {
  if (normalSide(entity) === 0) {
    const message = "Entité hors du plan XY, ignorée.";
    context.warn(EDxfImportWarningCode.UNSUPPORTED_ENTITY, message, entity);
    return undefined;
  }
  const curve = read(entity, context);
  if (curve === undefined) {
    const message = `Entité ${dxfLabel(entity)} incomplète ou dégénérée, ignorée.`;
    context.warn(EDxfImportWarningCode.UNSUPPORTED_ENTITY, message, entity);
  }
  return curve;
}

/**
 * Tracé d'une entité DXF, dans l'unité du fichier.
 *
 * Gère LINE, ARC, CIRCLE, LWPOLYLINE, POLYLINE (hors maillages), SPLINE et ELLIPSE. Une entité
 * de normale −z (fréquente après une symétrie dans un logiciel de CAO) a ses coordonnées d'objet
 * (OCS) retournées en x, d'après l'algorithme de l'axe arbitraire du format DXF : son axe x
 * devient −x et son sens de parcours s'inverse. Une entité hors du plan XY, un bloc (INSERT)
 * ou une entité non géométrique est ignorée avec un avertissement, comme une entité dégénérée.
 *
 * @param entity - Entité.
 * @param context - Tolérance, identifiants et avertissements.
 * @returns Le tracé (fermé pour un cercle, une polyligne fermée ou une ellipse complète), ou
 * `undefined` pour une entité ignorée.
 * @internal
 */
export function entityPath(entity: IDxfEntity, context: IEntityContext): IPath | undefined {
  const reader = READERS.get(entity.type);
  if (reader === undefined) {
    warnUnread(entity, context);
    return undefined;
  }
  const [read, objectCoordinates] = reader;
  const curve = readCurve(entity, read, context);
  if (curve === undefined) return undefined;
  const approximation = APPROXIMATIONS.get(entity.type);
  if (curve.approximated && approximation) context.warn(...approximation, entity);
  const mirrored = objectCoordinates && normalSide(entity) < 0;
  return mirrored ? transformPath(curve.path, scalingMatrix(-1, 1)) : curve.path;
}
