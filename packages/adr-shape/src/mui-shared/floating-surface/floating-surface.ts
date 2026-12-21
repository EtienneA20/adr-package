/**
 * Contour d'un menu ou d'une barre posés sur une vue : sans ombre portée, seule une bordure les
 * détache du fond.
 *
 * @internal
 */
export const FLOATING_SURFACE = {
  bgcolor: "background.paper",
  border: 1,
  borderColor: "divider",
} as const;
