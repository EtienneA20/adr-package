import { createRectanglePath } from "../../create";
import type { IPart } from "../../document";
import { pathBounds } from "../../measure";
import { vec2 } from "../../vector";
import {
  createExtrusion,
  createLoft,
  EEdgeFace,
  EEdgeProfileKind,
  type IEdgeTreatment,
  type IExtrusionVolume,
  type ILoftVolume,
} from "../../volume";
import { defaultProfile } from "../profile-defaults";

/** Épaisseur proposée pour un nouveau volume (mm), celle du volume par défaut du maillage. */
const DEFAULT_THICKNESS = 3;

/** Part de la longueur de la pièce laissée à chaque bout de l'axe d'un loft proposé. */
const AXIS_INSET = 0.05;

/**
 * Plaque proposée quand on donne un volume à une pièce.
 *
 * @returns La plaque, sans profil de bord.
 * @internal
 */
export function defaultExtrusion(): IExtrusionVolume {
  return createExtrusion(DEFAULT_THICKNESS);
}

/**
 * Loft proposé pour une pièce : axe le long de la plus grande dimension de son contour, à
 * mi-hauteur, légèrement rentré aux deux bouts (une section posée sur l'extrémité exacte du
 * contour n'aurait pas de largeur) ; deux sections rectangulaires de l'épaisseur proposée.
 *
 * @param part - Pièce.
 * @returns Le loft.
 * @internal
 */
export function defaultLoft(part: IPart): ILoftVolume {
  const { minX, minY, maxX, maxY } = pathBounds(part.contour.outer);
  const along = maxX - minX >= maxY - minY;
  const [lo, hi] = along ? [minX, maxX] : [minY, maxY];
  const inset = (hi - lo) * AXIS_INSET;
  const middle = along ? (minY + maxY) / 2 : (minX + maxX) / 2;
  const point = (value: number) => (along ? vec2(value, middle) : vec2(middle, value));
  const section = createRectanglePath(vec2(-0.5, -DEFAULT_THICKNESS / 2), 1, DEFAULT_THICKNESS);
  return createLoft({ from: point(lo + inset), to: point(hi - inset) }, [
    { position: 0, path: section },
    { position: 1, path: section },
  ]);
}

/**
 * Traitement de bord proposé : arrondi des deux faces sur tout le contour, avec un
 * identifiant absent des traitements existants.
 *
 * @param volume - Plaque.
 * @returns Le traitement.
 * @internal
 */
export function newTreatment(volume: IExtrusionVolume): IEdgeTreatment {
  const ids = new Set(volume.edges.map(({ id }) => id));
  let index = volume.edges.length + 1;
  while (ids.has(`edge-${String(index)}`)) index += 1;
  return {
    id: `edge-${String(index)}`,
    faces: EEdgeFace.BOTH,
    profile: defaultProfile(EEdgeProfileKind.ROUNDED, volume.thickness),
  };
}
