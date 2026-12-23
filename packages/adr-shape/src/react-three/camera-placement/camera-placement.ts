import { Vector3, type Box3 } from "three";

import { EViewPreset } from "../../view-options";

/**
 * Direction de la caméra vers la scène pour chaque vue, dans le repère de three.js (y vers le
 * haut) : le z du document y devient y, le y du document devient −z. La vue de dessus garde
 * un léger recul en z pour que les contrôles orbitaux ne s'y bloquent pas (axe vertical).
 */
const DIRECTIONS: Readonly<Record<EViewPreset, readonly [number, number, number]>> = {
  [EViewPreset.FRONT]: [0, 0, 1],
  [EViewPreset.TOP]: [0, 1, 1e-4],
  [EViewPreset.SIDE]: [1, 0, 0],
  [EViewPreset.BACK]: [0, 0, -1],
  [EViewPreset.LEFT]: [-1, 0, 0],
  [EViewPreset.BOTTOM]: [0, -1, 1e-4],
  [EViewPreset.THREE_QUARTER]: [1, 0.8, 1],
};

/** Marge autour de la scène cadrée. */
const MARGIN = 1.15;

/** Distance minimale (m), pour une scène réduite à un point. */
const MIN_DISTANCE = 1e-4;

/**
 * Distance minimale de la caméra, en multiple de la profondeur de la boîte devant le centre :
 * plus près, la perspective grossit trop l'avant d'un objet long vu par le bout (un couteau vu
 * de côté paraît alors aussi large que long).
 */
const DEPTH_RATIO = 2;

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
}

/**
 * Direction de la caméra d'une vue prédéfinie.
 *
 * @param view - Vue.
 * @returns La direction unitaire, de la scène vers la caméra.
 * @internal
 */
export function viewDirection(view: EViewPreset): Vector3 {
  return new Vector3(...DIRECTIONS[view]).normalize();
}

/**
 * Coins d'une boîte, par rapport à son centre.
 *
 * @param box - Boîte.
 * @returns Les huit coins.
 */
function cornerOffsets(box: Box3): Vector3[] {
  const half = box.getSize(new Vector3()).multiplyScalar(0.5);
  return [-1, 1].flatMap((x) =>
    [-1, 1].flatMap((y) => [-1, 1].map((z) => new Vector3(x * half.x, y * half.y, z * half.z))),
  );
}

/**
 * Axes de l'image pour une caméra placée dans une direction (y de la scène vers le haut).
 *
 * @param direction - Direction unitaire de la scène vers la caméra.
 * @returns Les axes horizontal et vertical de l'image.
 */
function imageAxes(direction: Vector3): { readonly right: Vector3; readonly up: Vector3 } {
  const right = new Vector3(0, 1, 0).cross(direction).normalize();
  return { right, up: direction.clone().cross(right) };
}

/**
 * Cadre une boîte depuis une vue : la caméra vise le centre de la boîte, à la plus courte
 * distance où ses huit coins tiennent dans le champ, marge comprise. Une sphère englobante
 * serait plus simple, mais un objet long et plat y paraît minuscule vu de côté. La caméra
 * reste toutefois à deux fois la profondeur de la boîte, pour limiter la déformation.
 *
 * @param box - Boîte englobante de la scène (non vide).
 * @param direction - Direction unitaire de la scène vers la caméra (voir `viewDirection`).
 * @param fov - Champ vertical de la caméra (degrés).
 * @param aspect - Rapport largeur / hauteur de l'image.
 * @returns Le placement.
 * @internal
 */
export function cameraPlacement(
  box: Box3,
  direction: Vector3,
  fov: number,
  aspect: number,
): ICameraPlacement {
  const center = box.getCenter(new Vector3());
  const { right, up } = imageAxes(direction);
  const tanVertical = Math.tan((fov * Math.PI) / 360) / MARGIN;
  const tanHorizontal = tanVertical * aspect;
  const corners = cornerOffsets(box);
  const depth = Math.max(...corners.map((corner) => corner.dot(direction)));
  const distance = Math.max(
    MIN_DISTANCE,
    DEPTH_RATIO * depth,
    ...corners.map(
      (corner) =>
        corner.dot(direction) +
        Math.max(
          Math.abs(corner.dot(right)) / tanHorizontal,
          Math.abs(corner.dot(up)) / tanVertical,
        ),
    ),
  );
  return { position: center.clone().addScaledVector(direction, distance), target: center };
}

/**
 * Zoom d'une caméra orthographique qui cadre une boîte, marge comprise.
 *
 * @param box - Boîte englobante de la scène (non vide).
 * @param direction - Direction unitaire de la scène vers la caméra.
 * @param size - Taille de l'image (pixels) : à zoom 1, un pixel vaut une unité de la scène.
 * @returns Le zoom.
 * @internal
 */
export function orthographicZoom(
  box: Box3,
  direction: Vector3,
  size: { readonly width: number; readonly height: number },
): number {
  const { right, up } = imageAxes(direction);
  const extent = (axis: Vector3): number =>
    Math.max(MIN_DISTANCE, ...cornerOffsets(box).map((corner) => 2 * Math.abs(corner.dot(axis))));
  return Math.min(size.width / extent(right), size.height / extent(up)) / MARGIN;
}
