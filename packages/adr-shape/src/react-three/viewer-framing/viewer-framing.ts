import { useThree } from "@react-three/fiber";
import { useCallback, useEffect, useRef } from "react";
import {
  OrthographicCamera,
  PerspectiveCamera,
  Sphere,
  Vector3,
  type Box3,
  type Camera,
  type EventDispatcher,
} from "three";

import { EViewPreset, type IViewOrientation } from "../../view-options";
import { cameraLimits } from "../camera-limits";
import { cameraPlacement, orthographicZoom, viewDirection } from "../camera-placement";
import { animateView, viewOrientation } from "../view-transition";

/** Champ vertical d'une caméra qui n'est pas en perspective (degrés). */
const DEFAULT_FOV = 35;

/** Recul d'une caméra orthographique, en rayons de la scène : il ne change que la profondeur. */
const ORTHOGRAPHIC_RADII = 8;

/** Bornes du zoom orthographique, en part du zoom qui cadre la scène. */
const ZOOM_RANGE = { min: 1 / 6, max: 60 } as const;

/** Contrôles orbitaux, réduits à ce que le cadrage utilise. */
interface IOrbitControls {
  /** Point visé. */
  readonly target: Vector3;
  /** Distance minimale au point visé. */
  minDistance: number;
  /** Distance maximale au point visé. */
  maxDistance: number;
  /** Zoom minimal d'une caméra orthographique. */
  minZoom: number;
  /** Zoom maximal d'une caméra orthographique. */
  maxZoom: number;
  /** Recalcule la caméra. */
  update(): void;
}

/** Scène à cadrer. */
interface IFrame {
  /** Boîte englobante (mètres). */
  readonly box: Box3;
  /** Direction unitaire de la scène vers la caméra. */
  readonly direction: Vector3;
  /** Taille de l'image (pixels). */
  readonly size: { readonly width: number; readonly height: number };
}

/**
 * Vrai si les contrôles par défaut de la scène sont orbitaux.
 *
 * @param controls - Contrôles.
 * @returns Le résultat.
 */
function isOrbitControls(
  controls: EventDispatcher | null,
): controls is EventDispatcher & IOrbitControls {
  return controls !== null && "target" in controls && controls.target instanceof Vector3;
}

/**
 * Applique les limites d'une caméra en perspective à sa position : plans de coupe, distances
 * des contrôles, et recul si elle est entrée dans la boîte de la scène (une pièce longue
 * tournée vers elle). Une caméra orthographique, toujours hors de la scène, n'en a pas besoin.
 *
 * @param camera - Caméra.
 * @param controls - Contrôles par défaut.
 * @param bounds - Boîte englobante de la scène.
 */
function limitCamera(camera: Camera, controls: EventDispatcher | null, bounds: Box3): void {
  if (!(camera instanceof PerspectiveCamera)) return;
  if (isOrbitControls(controls)) {
    const { target } = controls;
    const { minDistance, maxDistance } = cameraLimits(bounds, camera.position, target);
    Object.assign(controls, { minDistance, maxDistance });
    if (camera.position.distanceTo(target) < minDistance)
      camera.position.sub(target).setLength(minDistance).add(target);
  }
  const { near, far } = cameraLimits(bounds, camera.position, bounds.getCenter(new Vector3()));
  Object.assign(camera, { near, far });
  camera.updateProjectionMatrix();
}

/**
 * Règle le zoom et la profondeur d'une caméra orthographique, et les bornes de son zoom.
 *
 * @param camera - Caméra.
 * @param controls - Contrôles par défaut.
 * @param frame - Scène à cadrer.
 * @returns La distance de la caméra au centre de la scène.
 */
function frameOrthographic(
  camera: OrthographicCamera,
  controls: EventDispatcher | null,
  { box, direction, size }: IFrame,
): number {
  const radius = Math.max(box.getBoundingSphere(new Sphere()).radius, 1e-6);
  const distance = ORTHOGRAPHIC_RADII * radius;
  const zoom = orthographicZoom(box, direction, size);
  Object.assign(camera, { zoom, near: 0, far: 2 * distance });
  camera.updateProjectionMatrix();
  if (isOrbitControls(controls))
    Object.assign(controls, { minZoom: zoom * ZOOM_RANGE.min, maxZoom: zoom * ZOOM_RANGE.max });
  return distance;
}

/**
 * Place la caméra et les contrôles pour cadrer la scène depuis une direction.
 *
 * @param camera - Caméra.
 * @param controls - Contrôles par défaut.
 * @param frame - Scène à cadrer.
 */
function frameCamera(camera: Camera, controls: EventDispatcher | null, frame: IFrame): void {
  const { box, direction, size } = frame;
  const target = box.getCenter(new Vector3());
  if (camera instanceof OrthographicCamera) {
    const distance = frameOrthographic(camera, controls, frame);
    camera.position.copy(target).addScaledVector(direction, distance);
  } else {
    const fov = camera instanceof PerspectiveCamera ? camera.fov : DEFAULT_FOV;
    camera.position.copy(cameraPlacement(box, direction, fov, size.width / size.height).position);
  }
  camera.lookAt(target);
  if (!isOrbitControls(controls)) return;
  // Les limites de la vue précédente ne doivent pas retenir la caméra.
  Object.assign(controls, { minDistance: 0, maxDistance: Infinity });
  controls.target.copy(target);
  controls.update();
}

/**
 * Caméra qui cadre la scène depuis une vue prédéfinie, sans toucher à celle de l'écran (image
 * d'une vue, vignette).
 *
 * @param camera - Caméra de l'écran, dont la projection est reprise.
 * @param bounds - Boîte englobante de la scène.
 * @param view - Vue.
 * @param image - Taille de l'image (pixels).
 * @returns La copie, placée.
 * @internal
 */
export function presetCamera(
  camera: Camera,
  bounds: Box3,
  view: EViewPreset,
  image: { readonly width: number; readonly height: number },
): Camera {
  const copy = camera.clone();
  // Le zoom orthographique se calcule sur le cadre de la caméra, que la capture adapte à l'image.
  const size =
    copy instanceof OrthographicCamera
      ? { width: copy.right - copy.left, height: copy.top - copy.bottom }
      : image;
  frameCamera(copy, null, { box: bounds, direction: viewDirection(view), size });
  limitCamera(copy, null, bounds);
  copy.updateMatrixWorld();
  return copy;
}

/**
 * Cadrage de la scène et limites de la caméra.
 *
 * @internal
 */
export interface IUseViewFramingResult {
  /** À appeler à chaque mouvement de la caméra : applique ses limites. */
  readonly limit: () => void;
  /** Recadre la scène sans changer l'angle de vue. */
  readonly recenter: () => void;
}

/**
 * Cadre la scène : à l'arrivée du premier maillage (vue demandée, trois quarts à défaut), à
 * chaque vue demandée, au changement de projection (même angle), et au redimensionnement tant
 * qu'une vue est active. Après une rotation libre (vue absente), la caméra reste où
 * l'utilisateur l'a laissée, même si le document change. Ses limites suivent le document et
 * chaque mouvement. Un changement de vue fait tourner la scène (voir `animateView`).
 *
 * @param bounds - Boîte englobante de la scène (mètres).
 * @param view - Vue demandée, absente après une rotation libre.
 * @param viewVersion - Numéro de la demande (une même vue peut être redemandée).
 * @param onOrientationChange - Annonce de l'orientation, à chaque mouvement de la caméra.
 * @returns Les fonctions de limite et de recadrage.
 * @internal
 */
export function useViewFraming(
  bounds: Box3 | undefined,
  view: EViewPreset | undefined,
  viewVersion: number,
  onOrientationChange?: (orientation: IViewOrientation) => void,
): IUseViewFramingResult {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const latestBounds = useRef(bounds);
  // En ref : une fonction écrite en ligne change à chaque rendu et ne doit pas recadrer la vue.
  const announce = useRef(onOrientationChange);
  const framedCamera = useRef<Camera>(undefined);
  const direction = useRef(viewDirection(EViewPreset.THREE_QUARTER));
  useEffect(() => {
    latestBounds.current = bounds;
    announce.current = onOrientationChange;
  }, [bounds, onOrientationChange]);
  const limit = useCallback(() => {
    if (!latestBounds.current || framedCamera.current !== camera) return;
    limitCamera(camera, controls, latestBounds.current);
    camera.getWorldDirection(direction.current).negate();
    announce.current?.(viewOrientation(direction.current));
  }, [camera, controls]);
  const recenter = useCallback(() => {
    const box = latestBounds.current;
    if (!box) return;
    framedCamera.current = camera;
    frameCamera(camera, controls, { box, direction: direction.current.clone(), size });
    limit();
    invalidate();
  }, [camera, controls, size, limit, invalidate]);
  const hasBounds = bounds !== undefined;
  useEffect(() => {
    const framed = framedCamera.current === camera;
    if (view === undefined && framed) return undefined;
    const goal = view === undefined ? direction.current : viewDirection(view);
    const apply = (next: Vector3): void => {
      direction.current.copy(next);
      recenter();
    };
    if (framed) return animateView(direction.current.clone(), goal, apply);
    // Première image, ou autre projection : il n'y a pas de vue précédente à quitter.
    apply(goal);
    return undefined;
  }, [hasBounds, view, viewVersion, camera, recenter]);
  useEffect(limit, [limit, bounds]);
  return { limit, recenter };
}
