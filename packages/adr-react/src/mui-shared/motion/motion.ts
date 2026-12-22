import { keyframes, type SxProps, type Theme } from "@mui/material/styles";

/**
 * Durée d'un agrandissement, d'un balayage ou de l'arrivée d'un dialogue, en millisecondes.
 *
 * @internal
 */
export const MOVE_DURATION_MS = 250;

/**
 * Courbe des déplacements et changements de taille.
 *
 * @internal
 */
export const EASE = "cubic-bezier(0.2, 0, 0, 1)";

/**
 * Requête média qui entoure chaque mouvement : rien ne bouge si l'utilisateur réduit les
 * animations, même sans le `CssBaseline` du thème.
 *
 * @internal
 */
export const MOTION_OK = "@media (prefers-reduced-motion: no-preference)";

const reveal = keyframes`
  from { clip-path: inset(0 100% 0 0); opacity: 0; }
  to { clip-path: inset(0); opacity: 1; }
`;

const pulse = keyframes`
  50% { transform: scale(1.05); }
`;

const dialogIn = keyframes`
  from { transform: scale(0.96); }
  to { transform: none; }
`;

/**
 * Balayage d'un élément qui arrive, dans le sens de lecture. Rejoué à chaque montage : à ne poser
 * que sur ce qui apparaît vraiment.
 *
 * @param delayMs - Délai avant le départ (décalage des éléments d'une liste).
 * @returns Les styles `sx`.
 * @internal
 */
export function revealSx(delayMs = 0): SxProps<Theme> {
  return {
    [MOTION_OK]: {
      animation: `${reveal} ${String(MOVE_DURATION_MS)}ms ${EASE} ${String(delayMs)}ms backwards`,
    },
  };
}

/**
 * Pulsation unique qui confirme une réussite.
 *
 * @internal
 */
export const PULSE_SX: SxProps<Theme> = {
  [MOTION_OK]: { animation: `${pulse} 300ms cubic-bezier(0.34, 1.56, 0.64, 1)` },
};

/**
 * Animation d'arrivée d'un dialogue (valeur CSS de `animation`).
 *
 * @internal
 */
export const DIALOG_IN_ANIMATION = `${dialogIn} ${String(MOVE_DURATION_MS)}ms ${EASE}`;
