import { Box } from "@mui/material";
import type { ReactElement, ReactNode } from "react";

import { EASE, MOTION_OK } from "../motion";

/**
 * Props de {@link IconSwap}.
 *
 * @internal
 */
export interface IIconSwapProps {
  /** Icône de l'état de départ. */
  from: ReactNode;
  /** Icône de l'état activé. */
  to: ReactNode;
  /** Affiche `to` à la place de `from`. */
  active: boolean;
}

/**
 * Deux icônes superposées qui se croisent en fondu légèrement flou quand l'état change, au lieu
 * d'un remplacement brutal. Décoratif : le nom accessible reste porté par le bouton.
 *
 * @param props - Voir {@link IIconSwapProps}.
 * @returns Les deux icônes, une seule visible.
 * @internal
 */
export function IconSwap({ from, to, active }: IIconSwapProps): ReactElement {
  return (
    <Box
      component="span"
      aria-hidden
      sx={{
        display: "inline-grid",
        "& > span": { display: "inline-flex", gridArea: "1 / 1" },
        "& > [data-active=false]": { opacity: 0, filter: "blur(4px)", transform: "scale(0.8)" },
        [MOTION_OK]: {
          "& > span": {
            transition: `opacity 150ms ease, filter 150ms ease, transform 150ms ${EASE}`,
          },
        },
      }}
    >
      <span data-active={!active}>{from}</span>
      <span data-active={active}>{to}</span>
    </Box>
  );
}
