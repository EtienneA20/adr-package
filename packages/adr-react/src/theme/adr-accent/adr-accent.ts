/**
 * Palettes d'accent des conventions d'UI adr (skill `adr-ui-design`) : corail par défaut, puis
 * une couleur par section (bleu pour adr-react, rouge pour adr-nest, vert pour adr-misc, violet
 * pour adr-shape, `SHAPE` depuis 0.6.0).
 *
 * À passer à `createAdrTheme` ou `AdrThemeProvider` : l'accent devient la couleur `primary` du
 * thème MUI (boutons principaux, champ actif, liens, focus). Un seul accent par écran.
 *
 * @example
 * ```ts
 * const theme = createAdrTheme({ accent: EAdrAccent.REACT });
 * ```
 * @since 0.3.0
 */
export const EAdrAccent = {
  CORAL: "coral",
  REACT: "react",
  NEST: "nest",
  MISC: "misc",
  SHAPE: "shape",
} as const;

/** Valeur possible de {@link EAdrAccent}. */
export type EAdrAccent = (typeof EAdrAccent)[keyof typeof EAdrAccent];
