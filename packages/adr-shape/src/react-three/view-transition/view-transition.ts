import { Vector3 } from "three";

import { degreesToRadians, radiansToDegrees } from "../../units";
import type { IViewOrientation } from "../../view-options";

/** Durée d'un changement de vue (ms) : assez long pour suivre la rotation, sans faire attendre. */
const DURATION = 350;

/** Écart sous lequel deux directions sont confondues (radians). */
const SAME_DIRECTION = 1e-3;

/**
 * Orientation d'une direction de vue.
 *
 * @param direction - Direction unitaire de la scène vers la caméra (y vers le haut).
 * @returns L'azimut et la hauteur, en degrés.
 * @internal
 */
export function viewOrientation({ x, y, z }: Vector3): IViewOrientation {
  return {
    azimuth: radiansToDegrees(Math.atan2(x, z)),
    elevation: radiansToDegrees(Math.asin(Math.max(-1, Math.min(1, y)))),
  };
}

/**
 * Direction d'une orientation, inverse de {@link viewOrientation}.
 *
 * @param orientation - Azimut et hauteur, en degrés.
 * @returns La direction unitaire de la scène vers la caméra.
 */
function directionOf({ azimuth, elevation }: IViewOrientation): Vector3 {
  const [a, e] = [degreesToRadians(azimuth), degreesToRadians(elevation)];
  return new Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
}

/**
 * Vrai si la vue doit changer d'un coup : mouvements réduits demandés, ou navigateur qui ne
 * permet pas de le savoir.
 *
 * @returns Le résultat.
 */
function reducesMotion(): boolean {
  return (
    typeof window.matchMedia !== "function" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Fait tourner la vue d'une direction à une autre, par le plus court chemin autour de la
 * verticale : l'utilisateur voit la pièce tourner et garde ses repères. L'interpolation porte
 * sur l'azimut et la hauteur, pour que l'horizon reste droit (une interpolation sphérique
 * directe le pencherait).
 *
 * @param from - Direction de départ.
 * @param to - Direction d'arrivée, appliquée exactement à la fin.
 * @param apply - Applique une direction intermédiaire.
 * @returns La fonction qui interrompt le mouvement.
 * @internal
 */
export function animateView(
  from: Vector3,
  to: Vector3,
  apply: (direction: Vector3) => void,
): () => void {
  if (from.angleTo(to) < SAME_DIRECTION || reducesMotion()) {
    apply(to);
    return () => undefined;
  }
  const [start, end] = [viewOrientation(from), viewOrientation(to)];
  const turn = ((((end.azimuth - start.azimuth) % 360) + 540) % 360) - 180;
  // Départ lu sur la première image : `performance.now()` peut avoir une autre origine.
  let began: number | undefined;
  let frame = 0;
  const step = (now: number): void => {
    began ??= now;
    const progress = Math.min(1, (now - began) / DURATION);
    const eased = 1 - (1 - progress) ** 3;
    if (progress === 1) {
      apply(to);
      return;
    }
    apply(
      directionOf({
        azimuth: start.azimuth + turn * eased,
        elevation: start.elevation + (end.elevation - start.elevation) * eased,
      }),
    );
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return () => {
    cancelAnimationFrame(frame);
  };
}
