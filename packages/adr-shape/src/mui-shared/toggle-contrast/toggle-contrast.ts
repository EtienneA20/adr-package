/**
 * Couleur des bascules inactives d'un groupe : le gris par défaut de MUI est trop pâle sur le fond
 * d'une page ou d'une carte (contraste AA).
 *
 * @internal
 */
export const TOGGLE_CONTRAST = {
  "& .MuiToggleButton-root:not(.Mui-selected)": { color: "text.secondary" },
} as const;
