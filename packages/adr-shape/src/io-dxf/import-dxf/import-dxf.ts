import { assertArgument, assertPositive, itemAt } from "../../assert";
import { createContour } from "../../create";
import { createDocument, createPart, type IPart } from "../../document";
import { normalizeOrientation, transformPath } from "../../edit";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { idGeneratorOf } from "../../id";
import {
  chainPaths,
  classifyAnchor,
  isPathWithinRange,
  nestContours,
  utf8Length,
} from "../../io-shared";
import type { IPath } from "../../path";
import { scalingMatrix } from "../../transform";
import { DEFAULT_ARC_TOLERANCE, ELengthUnit, MAX_COORDINATE, toMillimeters } from "../../units";
import type { IDxfImportOptions } from "../dxf-import-options";
import type { IDxfImportResult } from "../dxf-import-result";
import type { IDxfImportWarning } from "../dxf-import-warning";
import { EDxfImportWarningCode } from "../dxf-import-warning-code";
import { readDxf, type IDxfEntity } from "../dxf-reader";
import { dxfUnitScale } from "../dxf-units";
import { dxfLabel, dxfLayer } from "../dxf-values";
import { entityPath } from "../entity-path";
import { isEntityWithinRange } from "../entity-range";

/** Taille maximale par défaut du texte (octets). */
const DEFAULT_MAX_BYTES = 5 * 1024 * 1024;

/** Nombre maximal d'entités par défaut. */
const DEFAULT_MAX_ENTITIES = 10_000;

/** Distance de soudure par défaut des extrémités (mm). */
const DEFAULT_JOIN_TOLERANCE = 0.01;

/** Réglages de l'import, valeurs par défaut comprises. */
type DxfImportSettings = Required<Omit<IDxfImportOptions, "createId">>;

/** Tracé lu et le calque de son entité. */
interface ILayerPath {
  readonly path: IPath;
  readonly layer: string;
}

/**
 * Valide les options et complète les valeurs par défaut.
 *
 * @param options - Options.
 * @returns Les réglages.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour une valeur invalide.
 */
function importSettings(options: IDxfImportOptions): DxfImportSettings {
  const {
    tolerance = DEFAULT_ARC_TOLERANCE,
    joinTolerance = DEFAULT_JOIN_TOLERANCE,
    unit = ELengthUnit.MILLIMETER,
    maxBytes = DEFAULT_MAX_BYTES,
    maxEntities = DEFAULT_MAX_ENTITIES,
  } = options;
  assertPositive(tolerance, "tolerance");
  assertPositive(joinTolerance, "joinTolerance");
  const units: readonly string[] = Object.values(ELengthUnit);
  assertArgument(units.includes(unit), "unit", unit, `une unité (${units.join(", ")})`);
  for (const [name, value] of [
    ["maxBytes", maxBytes],
    ["maxEntities", maxEntities],
  ] as const) {
    assertArgument(
      Number.isInteger(value) && value > 0,
      name,
      value,
      "un entier strictement positif",
    );
  }
  return { tolerance, joinTolerance, unit, maxBytes, maxEntities };
}

/**
 * Collecteur d'avertissements : un seul par code et par type d'entité (un fichier peut contenir
 * des milliers de textes ou de cotes).
 */
class WarningCollector {
  private readonly found = new Map<string, IDxfImportWarning>();

  /**
   * Ajoute un avertissement, s'il n'a pas déjà été signalé pour ce type d'entité.
   *
   * @param code - Code.
   * @param message - Message.
   * @param entity - Entité concernée, s'il y en a une.
   */
  add(code: EDxfImportWarningCode, message: string, entity?: IDxfEntity): void {
    const key = `${code} ${entity?.type ?? ""}`;
    if (this.found.has(key)) return;
    this.found.set(key, { code, message, ...(entity ? { entity: dxfLabel(entity) } : {}) });
  }

  /**
   * Avertissements, dans l'ordre de leur premier signalement.
   *
   * @returns La liste.
   */
  list(): IDxfImportWarning[] {
    return [...this.found.values()];
  }
}

/**
 * Millimètres par unité du fichier : son `$INSUNITS`, ou l'unité des options (avec un
 * avertissement) s'il est absent ou sans unité physique.
 *
 * @param code - Code d'unité de l'en-tête.
 * @param unit - Unité de repli.
 * @param warnings - Avertissements.
 * @returns Le facteur.
 */
function unitScale(
  code: number | undefined,
  unit: ELengthUnit,
  warnings: WarningCollector,
): number {
  const scale = dxfUnitScale(code);
  if (scale !== undefined) return scale;
  warnings.add(
    EDxfImportWarningCode.UNKNOWN_UNIT,
    `Unité du fichier absente ou inconnue : coordonnées lues en ${unit}.`,
  );
  return toMillimeters(1, unit);
}

/**
 * Boucles fermées des tracés lus : les tracés déjà fermés, puis les suites d'entités ouvertes
 * chaînées calque par calque (un contour est dessiné sur un seul calque).
 *
 * @param paths - Tracés lus (mm).
 * @param joinTolerance - Distance de soudure (mm).
 * @param warnings - Avertissements.
 * @returns Les boucles et leur calque.
 */
function closedLoops(
  paths: readonly ILayerPath[],
  joinTolerance: number,
  warnings: WarningCollector,
): ILayerPath[] {
  const loops = paths.filter(({ path }) => path.closed);
  const layers = new Map<string, IPath[]>();
  for (const { path, layer } of paths) {
    if (path.closed) continue;
    const layerPaths = layers.get(layer);
    if (layerPaths) layerPaths.push(path);
    else layers.set(layer, [path]);
  }
  let open = 0;
  for (const [layer, layerPaths] of layers) {
    const { closed, openCount } = chainPaths(layerPaths, joinTolerance);
    for (const path of closed) loops.push({ path, layer });
    open += openCount;
  }
  if (open > 0) {
    warnings.add(
      EDxfImportWarningCode.OPEN_CHAIN_IGNORED,
      `${String(open)} suite(s) d'entités non fermée(s), ignorée(s) : seules les formes fermées font des pièces.`,
    );
  }
  return loops;
}

/**
 * Lit les tracés des entités, convertis en millimètres. Une entité hors des limites est ignorée
 * avec un avertissement, avant calcul (valeurs aberrantes) ou après (arc presque plat, dont le
 * cercle est démesuré).
 *
 * @param entities - Entités.
 * @param settings - Réglages.
 * @param context - Facteur d'unité, identifiants et avertissements.
 * @returns Les tracés et leur calque.
 */
function readPaths(
  entities: readonly IDxfEntity[],
  settings: DxfImportSettings,
  context: { scale: number; createId: () => string; warnings: WarningCollector },
): ILayerPath[] {
  const { scale, createId, warnings } = context;
  const entityContext = {
    tolerance: settings.tolerance / scale,
    createId,
    warn: (code: EDxfImportWarningCode, message: string, entity: IDxfEntity) => {
      warnings.add(code, message, entity);
    },
  };
  const matrix = scalingMatrix(scale, scale);
  const outOfRange = (entity: IDxfEntity): [] => {
    const message = "Entité hors des limites (1 km) ou aux valeurs aberrantes, ignorée.";
    warnings.add(EDxfImportWarningCode.OUT_OF_RANGE, message, entity);
    return [];
  };
  return entities.flatMap((entity) => {
    if (!isEntityWithinRange(entity, MAX_COORDINATE / scale)) return outOfRange(entity);
    const read = entityPath(entity, entityContext);
    if (read === undefined) return [];
    const path = scale === 1 ? read : transformPath(read, matrix);
    return isPathWithinRange(path) ? [{ path, layer: dxfLayer(entity) }] : outOfRange(entity);
  });
}

/**
 * Lit un fichier DXF (ASCII, R12 à R2018) en pièces : une par contour fermé.
 *
 * Le texte est traité comme une donnée non fiable : taille et nombre d'entités bornés, aucune
 * ressource chargée ; une entité qui sort de `MAX_COORDINATE` (1 km) est ignorée et signalée.
 * Sont lus : LINE, ARC, CIRCLE, LWPOLYLINE et POLYLINE (renflements),
 * SPLINE (exacte jusqu'au degré 3, approchée si rationnelle) et ELLIPSE (approchée), dans le
 * plan XY, y compris les entités retournées (normale −z). Les coordonnées sont converties en
 * millimètres d'après `$INSUNITS` (à défaut : l'option `unit`).
 *
 * Les entités ouvertes d'un même calque sont chaînées par leurs extrémités (à `joinTolerance`
 * près) ; les boucles fermées sont regroupées en contours par imbrication (pair : extérieur,
 * impair : trou) et orientées (extérieur trigonométrique, trous horaires). Chaque contour donne
 * une pièce placée à l'origine, nommée d'après son calque (sauf le calque « 0 »). Les blocs,
 * textes, cotes, hachures et suites restées ouvertes sont ignorés et signalés dans `warnings`.
 *
 * @param text - Texte DXF.
 * @param options - Tolérances, unité de repli, limites et identifiants.
 * @returns Le document et les avertissements.
 * @throws {@link ShapeError} `INVALID_DXF` si le texte dépasse `maxBytes` ou `maxEntities`,
 * est un DXF binaire, est tronqué, contient un code de groupe invalide ou n'a pas de section
 * ENTITIES ; `INVALID_ARGUMENT` pour une option invalide.
 * @example
 * ```ts
 * const { document, warnings } = importDxf(await file.text());
 * for (const warning of warnings) console.warn(warning.message, warning.entity);
 * ```
 * @since 0.1.0
 */
export function importDxf(text: string, options: IDxfImportOptions = {}): IDxfImportResult {
  const settings = importSettings(options);
  const { maxBytes } = settings;
  if (text.length > maxBytes || utf8Length(text) > maxBytes) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_DXF,
      `Le fichier DXF dépasse ${String(maxBytes)} octets.`,
      { maxBytes },
    );
  }
  const drawing = readDxf(text, settings.maxEntities);
  const warnings = new WarningCollector();
  const createId = idGeneratorOf(options);
  const scale = unitScale(drawing.units, settings.unit, warnings);
  const paths = readPaths(drawing.entities, settings, { scale, createId, warnings });
  const loops = closedLoops(paths, settings.joinTolerance, warnings).map(({ path, layer }) => ({
    path: { ...path, anchors: path.anchors.map(classifyAnchor) },
    layer,
  }));
  const parts = nestContours(loops.map(({ path }) => path)).map(({ outer, holes }): IPart => {
    const { path, layer } = itemAt(loops, outer);
    const contour = createContour(
      path,
      holes.map((index) => itemAt(loops, index).path),
    );
    const name = layer === "0" ? {} : { name: layer };
    return createPart(normalizeOrientation(contour), { id: createId(), ...name });
  });
  return { document: createDocument({ parts }), warnings: warnings.list() };
}
