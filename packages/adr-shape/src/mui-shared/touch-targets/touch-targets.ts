/** Cible tactile minimale (pixels). */
const TARGET = { minWidth: 44, minHeight: 44 } as const;

/**
 * Styles d'un conteneur de boutons : au doigt ou sur un écran étroit, chaque bouton fait au moins
 * 44 pixels de côté ; à la souris, il reste compact.
 *
 * @internal
 */
export const TOUCH_TARGETS = {
  "@media (pointer: coarse), (max-width: 599.95px)": {
    "& .MuiIconButton-root, & .MuiToggleButton-root": TARGET,
    "& .MuiButton-root": { minHeight: 44 },
  },
} as const;
