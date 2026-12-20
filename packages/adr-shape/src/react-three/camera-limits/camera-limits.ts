import { Sphere, type Box3, type Vector3 } from "three";

/** Marge laissée entre la caméra et la boîte de la scène, en part du rayon. */
const CLEARANCE = 0.04;

/** Recul maximal, en rayons de la scène : l'objet reste visible (environ un dixième de l'image). */
const MAX_RADII = 24;

/** Part de la distance à la boîte où se place le plan proche. */
const NEAR_SHARE = 0.2;

/** Plan proche le plus court, en part du rayon (précision du tampon de profondeur). */
const NEAR_FLOOR = 1e-3;

/** Profondeur gardée derrière la scène (ombre au sol comprise), en rayons. */
const FAR_RADII = 4;

/**
 * Limites de la caméra pour une position et un point visé.
 *
 * @internal
 */
export interface ICameraLimits {
  /** Plan proche. */
  readonly near: number;
  /** Plan lointain. */
  readonly far: number;
  /** Distance minimale au point visé, dans la direction actuelle. */
  readonly minDistance: number;
  /** Distance maximale au point visé. */
  readonly maxDistance: number;
}

/**
 * Distance à laquelle une demi-droite sort d'une boîte (méthode des dalles, Kay et Kajiya,
 * 1986), ou 0 si elle ne la traverse pas.
 *
 * @param box - Boîte.
 * @param origin - Origine.
 * @param direction - Direction unitaire.
 * @returns La distance de sortie.
 */
function exitDistance(box: Box3, origin: Vector3, direction: Vector3): number {
  let enter = -Infinity;
  let exit = Infinity;
  for (const axis of ["x", "y", "z"] as const) {
    const low = box.min[axis] - origin[axis];
    const high = box.max[axis] - origin[axis];
    if (direction[axis] === 0) {
      if (low > 0 || high < 0) return 0;
      continue;
    }
    const [a, b] = [low / direction[axis], high / direction[axis]];
    enter = Math.max(enter, Math.min(a, b));
    exit = Math.min(exit, Math.max(a, b));
  }
  return exit >= enter ? Math.max(0, exit) : 0;
}

/**
 * Limites de la caméra, à recalculer à chaque mouvement. Les plans de coupe suivent la
 * distance à la scène : figés au cadrage, ils trancheraient l'objet dès qu'on s'en approche ou
 * qu'on tourne une pièce longue vers soi. La distance minimale dépend de la direction, pour que
 * la caméra reste hors de la boîte de la scène même quand elle passe devant une extrémité.
 *
 * @param box - Boîte englobante de la scène (non vide).
 * @param position - Position de la caméra.
 * @param target - Point visé.
 * @returns Les limites.
 * @internal
 */
export function cameraLimits(box: Box3, position: Vector3, target: Vector3): ICameraLimits {
  const sphere = box.getBoundingSphere(new Sphere());
  const radius = Math.max(sphere.radius, 1e-6);
  const direction = position.clone().sub(target).normalize();
  return {
    near: Math.max(box.distanceToPoint(position) * NEAR_SHARE, radius * NEAR_FLOOR),
    far: position.distanceTo(sphere.center) + FAR_RADII * radius,
    minDistance: exitDistance(box, target, direction) + CLEARANCE * radius,
    maxDistance: MAX_RADII * radius,
  };
}
