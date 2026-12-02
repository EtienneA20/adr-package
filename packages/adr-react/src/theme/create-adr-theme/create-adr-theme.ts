import { createTheme, type Shadows, type Theme, type ThemeOptions } from "@mui/material/styles";

import { EAdrAccent } from "../adr-accent";
import { adrComponents } from "../adr-components";
import { adrPaletteOf } from "../adr-palette";
import { ADR_FONTS } from "../adr-tokens";

/**
 * Options de {@link createAdrTheme}.
 *
 * @example
 * ```ts
 * const options: IAdrThemeOptions = { accent: EAdrAccent.NEST };
 * ```
 * @since 0.3.0
 */
export interface IAdrThemeOptions {
  /** Palette d'accent (couleur `primary`). Par défaut : corail. */
  accent?: EAdrAccent | undefined;
  /**
   * Options MUI fusionnées après celles du thème adr (typographie, composants, points de
   * rupture…), pour adapter le thème à une application sans le réécrire.
   */
  overrides?: ThemeOptions | undefined;
}

/** Aucune ombre : les conventions d'UI n'utilisent que des bordures fines. */
const NO_SHADOWS = Array.from({ length: 25 }, () => "none") as Shadows;

const TITLE = { fontWeight: 700, letterSpacing: "-0.02em" } as const;

/** Durée des transitions (couleur et bordure uniquement, `--adr-duration`). */
const DURATION = 150;

/**
 * Crée le thème MUI des conventions d'UI adr (skill `adr-ui-design`) : neutres chauds, un
 * accent, mode clair et sombre, typographie système, aucune ombre ni ripple, cibles de 44 px,
 * focus visible et liens soulignés.
 *
 * Le thème utilise les variables CSS de MUI et contient les deux modes. Le mode actif est celui
 * de l'attribut `data-theme` de `<html>` (`"light"` par défaut, `"dark"`), posé par
 * l'application avant le rendu comme le prévoient les conventions : le thème du système n'est
 * jamais suivi. À fournir à `AdrThemeProvider` (recommandé) ou au `ThemeProvider` de MUI.
 *
 * @param options - Accent et surcharges MUI facultatives.
 * @returns Le thème MUI.
 * @example
 * ```tsx
 * const theme = createAdrTheme({ accent: EAdrAccent.REACT });
 * <AdrThemeProvider theme={theme}>{children}</AdrThemeProvider>;
 * ```
 * @since 0.3.0
 */
export function createAdrTheme(options: IAdrThemeOptions = {}): Theme {
  const { accent = EAdrAccent.CORAL, overrides = {} } = options;
  return createTheme(
    {
      cssVariables: { colorSchemeSelector: "data-theme" },
      defaultColorScheme: "light",
      colorSchemes: {
        light: { palette: adrPaletteOf(accent, "light") },
        dark: { palette: adrPaletteOf(accent, "dark") },
      },
      shape: { borderRadius: 10 },
      shadows: NO_SHADOWS,
      transitions: {
        duration: {
          shortest: DURATION,
          shorter: DURATION,
          short: DURATION,
          standard: DURATION,
          complex: DURATION,
          enteringScreen: DURATION,
          leavingScreen: DURATION,
        },
      },
      typography: {
        fontFamily: ADR_FONTS.text,
        h1: { fontWeight: 750, letterSpacing: "-0.035em", fontSize: "clamp(2.2rem, 6vw, 3.5rem)" },
        h2: TITLE,
        h3: TITLE,
        h4: TITLE,
        h5: TITLE,
        h6: TITLE,
        button: { fontWeight: 600, textTransform: "none" },
        overline: { fontSize: "0.8rem", letterSpacing: "0.08em", fontWeight: 600 },
      },
      components: adrComponents(),
    },
    overrides,
  );
}
