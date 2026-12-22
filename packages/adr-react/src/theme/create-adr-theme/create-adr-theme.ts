import {
  createTheme,
  type PaletteOptions,
  type Shadows,
  type Theme,
  type ThemeOptions,
} from "@mui/material/styles";

import { MOVE_DURATION_MS } from "../../mui-shared";
import { EAdrAccent } from "../adr-accent";
import { adrComponents } from "../adr-components";
import { adrPaletteOf, type IAdrThemePalette, projectPaletteOf } from "../adr-palette";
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
   * Couleurs du projet, à la place des neutres et de l'accent adr (`accent` est alors ignoré).
   * Les nuances (survol, fond teinté, texte posé dessus, transparences) en sont déduites.
   */
  palette?: IAdrThemePalette | undefined;
  /**
   * Options MUI fusionnées après celles du thème adr (typographie, composants, points de
   * rupture…), pour adapter le thème à une application sans le réécrire.
   */
  overrides?: ThemeOptions | undefined;
}

/** Aucune ombre : les conventions d'UI n'utilisent que des bordures fines. */
const NO_SHADOWS = Array.from({ length: 25 }, () => "none") as Shadows;

const TITLE = { fontWeight: 700, letterSpacing: "-0.02em" } as const;

/** Durée des transitions de couleur et de bordure (`--adr-duration`). */
const DURATION = 150;

/**
 * Palette d'un mode : celle du projet, sinon celle de l'accent adr.
 *
 * @param options - Options du thème.
 * @param mode - Mode de couleur.
 * @returns Les options de palette MUI.
 */
function modePalette(options: IAdrThemeOptions, mode: "light" | "dark"): PaletteOptions {
  const { accent = EAdrAccent.CORAL, palette } = options;
  if (!palette) return adrPaletteOf(accent, mode);
  return projectPaletteOf(palette[mode] ?? palette.light, mode);
}

/**
 * Crée le thème MUI des règles d'UI adr (skill `adr-ui-design`) : mode clair et sombre, typographie système, aucune ombre ni ripple, cibles de 44 px,
 * focus visible et liens soulignés.
 *
 * Le thème utilise les variables CSS de MUI et contient les deux modes. Le mode actif est celui
 * de l'attribut `data-theme` de `<html>` (`"light"` par défaut, `"dark"`), posé par
 * l'application avant le rendu comme le prévoient les conventions : le thème du système n'est
 * jamais suivi.
 *
 * Les règles d'UI ne fixent aucune couleur : un nouveau projet donne les siennes avec `palette`.
 * Sans elle, le thème prend les couleurs des projets adr (neutres chauds et un `accent`).
 *
 * À fournir à `AdrThemeProvider` (recommandé) ou au `ThemeProvider` de MUI.
 *
 * @param options - Palette ou accent, et surcharges MUI facultatives.
 * @returns Le thème MUI.
 * @throws {@link Error} Si une couleur de `palette` n'est pas hexadécimale.
 * @example
 * ```tsx
 * const theme = createAdrTheme({ accent: EAdrAccent.REACT });
 * <AdrThemeProvider theme={theme}>{children}</AdrThemeProvider>;
 * ```
 * @since 0.3.0
 */
export function createAdrTheme(options: IAdrThemeOptions = {}): Theme {
  const { overrides = {} } = options;
  return createTheme(
    {
      cssVariables: { colorSchemeSelector: "data-theme" },
      defaultColorScheme: "light",
      colorSchemes: {
        light: { palette: modePalette(options, "light") },
        dark: { palette: modePalette(options, "dark") },
      },
      shape: { borderRadius: 10 },
      shadows: NO_SHADOWS,
      transitions: {
        duration: {
          shortest: DURATION,
          shorter: DURATION,
          short: DURATION,
          standard: MOVE_DURATION_MS,
          complex: MOVE_DURATION_MS,
          enteringScreen: MOVE_DURATION_MS,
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
