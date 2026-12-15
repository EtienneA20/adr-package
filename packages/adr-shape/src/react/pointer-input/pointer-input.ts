import type { IVec2 } from "../../vector";

/**
 * Événement pointeur (souris, stylet, tactile) transmis au contrôleur de l'outil actif
 * (`usePointerController`), déjà converti en coordonnées du document par le rendu.
 *
 * @example
 * ```ts
 * const input: IPointerInput = {
 *   point: screenToWorld(viewport, screen),
 *   screen,
 *   pointerId: event.pointerId,
 *   button: event.button,
 *   shift: event.shiftKey,
 *   alt: event.altKey,
 *   mod: event.ctrlKey || event.metaKey,
 * };
 * ```
 * @since 0.1.0
 */
export interface IPointerInput {
  /** Position dans le document (mm, y vers le haut). */
  readonly point: IVec2;
  /** Position à l'écran (pixels, relative au canevas), pour les seuils et le défilement. */
  readonly screen: IVec2;
  /** Identifiant du pointeur (`PointerEvent.pointerId`) : deux pointeurs = pincement. */
  readonly pointerId: number;
  /** Bouton (`PointerEvent.button`) : 0 principal, 1 milieu (défilement), 2 ignoré. */
  readonly button: number;
  /** Maj : ajoute à la sélection (ou en retire). */
  readonly shift: boolean;
  /** Alt : désactive l'aimantation pendant le geste. */
  readonly alt: boolean;
  /** Ctrl ou Cmd : le rectangle de sélection prend les ancres au lieu des pièces. */
  readonly mod: boolean;
}
