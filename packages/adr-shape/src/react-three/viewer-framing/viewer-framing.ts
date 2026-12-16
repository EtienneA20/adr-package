import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { PerspectiveCamera, Vector3, type Box3, type Camera, type EventDispatcher } from "three";

import { cameraPlacement, type ICameraPlacement } from "../camera-placement";
import { EViewPreset } from "../view-preset";

/** Champ vertical d'une caméra qui n'est pas en perspective (degrés). */
const DEFAULT_FOV = 35;

/** Contrôles orbitaux, réduits à ce que le cadrage utilise. */
interface IOrbitControls {
  /** Point visé. */
  readonly target: Vector3;
  /** Recalcule la caméra. */
  update(): void;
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
 * Place la caméra et les contrôles.
 *
 * @param camera - Caméra.
 * @param controls - Contrôles par défaut.
 * @param placement - Placement.
 */
function placeCamera(
  camera: Camera,
  controls: EventDispatcher | null,
  placement: ICameraPlacement,
): void {
  camera.position.copy(placement.position);
  camera.lookAt(placement.target);
  if (camera instanceof PerspectiveCamera) {
    camera.near = placement.near;
    camera.far = placement.far;
    camera.updateProjectionMatrix();
  }
  if (isOrbitControls(controls)) {
    controls.target.copy(placement.target);
    controls.update();
  }
}

/**
 * Cadre la scène : à l'arrivée du premier maillage (vue demandée, trois quarts à défaut), à
 * chaque vue demandée, et au redimensionnement tant qu'une vue est active. Après une rotation
 * libre (vue absente), la caméra reste où l'utilisateur l'a laissée, même si le document change.
 *
 * @param bounds - Boîte englobante de la scène (mètres).
 * @param view - Vue demandée, absente après une rotation libre.
 * @param viewVersion - Numéro de la demande (une même vue peut être redemandée).
 * @internal
 */
export function useViewFraming(
  bounds: Box3 | undefined,
  view: EViewPreset | undefined,
  viewVersion: number,
): void {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const latestBounds = useRef(bounds);
  const framed = useRef(false);
  useEffect(() => {
    latestBounds.current = bounds;
  }, [bounds]);
  const hasBounds = bounds !== undefined;
  useEffect(() => {
    const box = latestBounds.current;
    if (!box || (view === undefined && framed.current)) return;
    framed.current = true;
    const fov = camera instanceof PerspectiveCamera ? camera.fov : DEFAULT_FOV;
    const aspect = size.width / size.height;
    placeCamera(
      camera,
      controls,
      cameraPlacement(box, view ?? EViewPreset.THREE_QUARTER, fov, aspect),
    );
    invalidate();
  }, [hasBounds, view, viewVersion, camera, controls, size, invalidate]);
}
