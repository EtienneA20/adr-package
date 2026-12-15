import { assertArgument, assertPositive } from "../../assert";
import type { IVec2 } from "../../vector";
import type { EEdgeFace, EdgeProfile } from "../../volume";
import { profileShape } from "../profile-shape";

/**
 * Profondeur qu'un profil de bord retire sur une face, à une distance donnée du bord. C'est
 * la fonction que le maillage applique en chaque point : la face descend de cette profondeur.
 *
 * @param profile - Profil.
 * @param distance - Distance au bord (mm, positive ou nulle).
 * @param thickness - Épaisseur de la pièce (mm).
 * @param faces - Faces touchées (la profondeur d'un amincissement se partage entre elles).
 * @returns La profondeur (mm), nulle au-delà de la largeur du profil. Elle n'est pas bornée
 * par l'épaisseur minimale (le maillage le fait).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si l'épaisseur n'est pas strictement positive
 * ou si la distance est négative.
 * @example
 * ```ts
 * const grind = { kind: EEdgeProfileKind.FLAT, width: 20, edgeThickness: 0.4 } as const;
 * edgeProfileDepth(grind, 0, 4, EEdgeFace.BOTH); // 1,8 : (4 − 0,4) / 2
 * edgeProfileDepth(grind, 10, 4, EEdgeFace.BOTH); // 0,9
 * ```
 * @since 0.1.0
 */
export function edgeProfileDepth(
  profile: EdgeProfile,
  distance: number,
  thickness: number,
  faces: EEdgeFace,
): number {
  assertPositive(thickness, "thickness");
  assertArgument(distance >= 0, "distance", distance, "une distance positive ou nulle");
  return profileShape(profile, thickness, faces).depth(distance);
}

/**
 * Courbe d'un profil de bord dans le plan (distance au bord, profondeur retirée), du bord à la
 * fin du profil, ruptures de pente comprises : pour dessiner l'aperçu d'un éditeur de profil.
 *
 * @param profile - Profil.
 * @param thickness - Épaisseur de la pièce (mm).
 * @param faces - Faces touchées.
 * @param samples - Nombre d'intervalles réguliers (défaut 64).
 * @returns Les points (x : distance, y : profondeur, en mm), de distance croissante.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si l'épaisseur n'est pas strictement positive
 * ou si `samples` n'est pas un entier ≥ 1.
 * @example
 * ```ts
 * const points = edgeProfileCurve({ kind: EEdgeProfileKind.ROUNDED, radius: 3 }, 6, EEdgeFace.BOTH);
 * const d = points.map(({ x, y }) => `${x},${-y}`).join(" ");
 * ```
 * @since 0.1.0
 */
export function edgeProfileCurve(
  profile: EdgeProfile,
  thickness: number,
  faces: EEdgeFace,
  samples = 64,
): readonly IVec2[] {
  assertPositive(thickness, "thickness");
  assertArgument(Number.isInteger(samples) && samples >= 1, "samples", samples, "un entier ≥ 1");
  const shape = profileShape(profile, thickness, faces);
  const distances = new Set<number>(
    Array.from({ length: samples + 1 }, (_, index) => (shape.reach * index) / samples),
  );
  for (const crease of shape.creases) distances.add(crease);
  return [...distances]
    .sort((a, b) => a - b)
    .map((distance) => ({ x: distance, y: shape.depth(distance) }));
}
