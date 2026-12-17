import { assertArgument, assertPositive } from "../../assert";
import { findPart, partWorldContour, type IShapeDocument } from "../../document";
import { DEFAULT_FLATTEN_TOLERANCE } from "../../units";
import type { IDxfExportOptions } from "../dxf-export-options";
import { dxfLayerName } from "../dxf-layer-name";
import { exactShapes, flatShape } from "../dxf-shape";
import { EDxfVersion } from "../dxf-version";
import { writeR12 } from "../write-r12";
import { writeR2000 } from "../write-r2000";

/** Décimales par défaut des coordonnées (le micromètre au millième). */
const DEFAULT_DECIMALS = 6;

/**
 * Valide les options et complète les valeurs par défaut.
 *
 * @param options - Options.
 * @returns La version, les décimales et la tolérance.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour une version, des décimales ou une
 * tolérance invalides.
 */
function exportSettings(options: IDxfExportOptions) {
  const {
    version = EDxfVersion.R12,
    decimals = DEFAULT_DECIMALS,
    tolerance = DEFAULT_FLATTEN_TOLERANCE,
  } = options;
  const versions: readonly string[] = Object.values(EDxfVersion);
  assertArgument(
    versions.includes(version),
    "version",
    version,
    `une version (${versions.join(", ")})`,
  );
  assertArgument(
    Number.isInteger(decimals) && decimals >= 0 && decimals <= 15,
    "decimals",
    decimals,
    "un entier de 0 à 15",
  );
  assertPositive(tolerance, "tolerance");
  return { r12: version === EDxfVersion.R12, decimals, tolerance };
}

/**
 * Exporte des pièces en DXF, en millimètres, pour un logiciel de découpe ou de CAO.
 *
 * Chaque pièce est placée dans le repère du document (placement appliqué) et écrite sur son
 * propre calque, nommé d'après la pièce (ou `layerName`) et nettoyé : lettres et chiffres
 * ASCII, `$`, `-` et `_`. Chaque tracé (extérieur et trous) donne un cercle s'il en est un,
 * sinon une polyligne fermée dont les segments à origine d'arc sont des renflements (arcs
 * exacts). Les autres cubiques sont aplaties à `tolerance` près en R12 (AC1009, lu partout) et
 * écrites en splines exactes en R2000 (AC1015) : le tracé est alors découpé en polylignes et
 * splines mises bout à bout. L'en-tête déclare le millimètre (`$INSUNITS` = 4) ; `importDxf`
 * relit le fichier.
 *
 * @param document - Document.
 * @param options - Pièces, version, décimales, tolérance et noms des calques.
 * @returns Le texte DXF.
 * @throws {@link ShapeError} `PART_NOT_FOUND` si une pièce demandée n'existe pas ;
 * `INVALID_ARGUMENT` pour une version, des décimales ou une tolérance invalides.
 * @example
 * ```ts
 * const dxf = exportDxf(document, { version: EDxfVersion.R2000 });
 * const blob = new Blob([dxf], { type: "application/dxf" });
 * ```
 * @since 0.1.0
 */
export function exportDxf(document: IShapeDocument, options: IDxfExportOptions = {}): string {
  const { r12, decimals, tolerance } = exportSettings(options);
  const parts = options.partIds
    ? options.partIds.map((id) => findPart(document, id))
    : document.parts;
  const groups = parts.map((part) => {
    const { outer, holes } = partWorldContour(document, part.id);
    const layer = dxfLayerName(options.layerName?.(part) ?? part.name, r12);
    return { layer, paths: [outer, ...holes] };
  });
  if (r12) {
    return writeR12(
      groups.map(({ layer, paths }) => ({
        layer,
        shapes: paths.map((path) => flatShape(path, tolerance)),
      })),
      decimals,
    );
  }
  return writeR2000(
    groups.map(({ layer, paths }) => ({ layer, shapes: paths.flatMap(exactShapes) })),
    decimals,
  );
}
