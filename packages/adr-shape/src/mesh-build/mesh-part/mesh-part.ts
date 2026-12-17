import type { IPart } from "../../document";
import type { IMeshData } from "../../mesh-data";
import { EVolumeKind } from "../../volume";
import { extrusionMesh } from "../extrusion-mesh";
import { loftMesh } from "../loft-mesh";
import type { IMeshOptions } from "../mesh-options";
import { preparePart } from "../prepared-part";

/**
 * Maille le volume d'une pièce dans son repère local : plaque d'épaisseur constante aux bords
 * éventuellement profilés, ou loft ajusté au contour. Une pièce sans volume reçoit
 * `options.defaultVolume`. Le maillage est fermé, orienté vers l'extérieur, et ses zones
 * (faces, flanc, profils, extrémités, bandes des motifs de surface d'une plaque) permettent un
 * matériau par zone.
 *
 * À utiliser pour l'aperçu 3D, un export STL / GLB ou un calcul de volume ; pour un document
 * entier, préférer `meshDocument`, qui ne lève pas.
 *
 * @param part - Pièce.
 * @param options - Réglages du maillage.
 * @returns Le maillage, dans le repère local de la pièce (mm).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si un réglage est hors de son domaine ou si le
 * plan dépasse `maxVertices` sommets, `INVALID_PATH` si le contour a une erreur,
 * `INVALID_VOLUME` si le volume en a une (section plate, loft hors du contour…) ; les
 * problèmes dans `details.issues`.
 * @example
 * ```ts
 * const plate = createPart(createContour(createRectanglePath(vec2(0, 0), 60, 40)), {
 *   volume: createExtrusion(4),
 * });
 * const mesh = meshPart(plate, { tolerance: 0.05 });
 * analyzeMesh(mesh).volume; // ≈ 9600
 * ```
 * @since 0.1.0
 */
export function meshPart(part: IPart, options: IMeshOptions = {}): IMeshData {
  const { volume, options: resolved } = preparePart(part, options);
  if (volume.kind !== EVolumeKind.EXTRUSION) return loftMesh(part, volume, resolved);
  // Comme `validateDocument` : seule une plaque déclarée reçoit ses motifs, pas le volume par
  // défaut d'une pièce qui n'en a pas.
  const patterns = part.volume === undefined ? [] : (part.appearance?.patterns ?? []);
  return extrusionMesh(part, volume, resolved, patterns);
}
