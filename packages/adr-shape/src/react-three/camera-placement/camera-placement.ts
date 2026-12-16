import { Sphere, Vector3, type Box3 } from "three";

import { EViewPreset } from "../view-preset";

/**
 * Direction de la caméra vers la scène pour chaque vue, dans le repère de three.js (y vers le
 * haut) : le z du document y devient y, le y du document devient −z. La vue de dessus garde
 * un léger recul en z pour que les contrôles orbitaux ne s'y bloquent pas (axe vertical).
 */
const DIRECTIONS: Readonly<Record<EViewPreset, readonly [number, number, number]>> = {
  [EViewPreset.FRONT]: [0, 0, 1],
  [EViewPreset.TOP]: [0, 1, 1e-4],
  [EViewPreset.SIDE]: [1, 0, 0],
  [EViewPreset.THREE_QUARTER]: [1, 0.8, 1],
};

/** Marge autour de la scène cadrée. */
const MARGIN = 1.15;

/**
 * Placement de la caméra.
 *
 * @internal
 */
export interface ICameraPlacement {
  /** Position de la caméra. */
  readonly position: Vector3;
  /** Point visé (centre de la scène). */
  readonly target: Vector3;
  /** Plan proche. */
  readonly near: number;
  /** Plan lointain. */
  readonly far: number;
}

/**
 * Cadre une boîte depuis une vue : la caméra vise le centre de la sphère englobante, à la
 * distance où cette sphère tient dans le champ vertical (et horizontal, selon le format).
 *
 * @param box - Boîte englobante de la scène (non vide).
 * @param view - Vue.
 * @param fov - Champ vertical de la caméra (degrés).
 * @param aspect - Rapport largeur / hauteur de l'image.
 * @returns Le placement.
 * @internal
 */
export function cameraPlacement(
  box: Box3,
  view: EViewPreset,
  fov: number,
  aspect: number,
): ICameraPlacement {
  const sphere = box.getBoundingSphere(new Sphere());
  const halfVertical = (fov * Math.PI) / 360;
  const halfHorizontal = Math.atan(Math.tan(halfVertical) * aspect);
  const radius = Math.max(sphere.radius, 1e-6);
  const distance = (MARGIN * radius) / Math.sin(Math.min(halfVertical, halfHorizontal));
  const direction = new Vector3(...DIRECTIONS[view]).normalize();
  return {
    position: sphere.center.clone().addScaledVector(direction, distance),
    target: sphere.center.clone(),
    near: Math.max(distance - 2 * radius, distance / 1000),
    far: distance + 4 * radius,
  };
}
