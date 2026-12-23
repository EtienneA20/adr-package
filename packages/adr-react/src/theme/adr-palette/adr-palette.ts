import { getContrastRatio, mixColors } from "@etiennea20/adr-misc";
import { darken, type PaletteOptions } from "@mui/material/styles";

import type { EAdrAccent } from "../adr-accent";
import { ADR_ACCENTS, ADR_NEUTRALS, type AdrColorMode } from "../adr-tokens";

/**
 * Couleurs d'un mode (clair ou sombre) d'une palette de projet, en hexadécimal. Les rôles
 * facultatifs sont déduits des autres.
 *
 * @example
 * ```ts
 * const light: IAdrModeColors = {
 *   background: "#ffffff",
 *   surface: "#ffffff",
 *   text: "#111111",
 *   accent: "#0b5cad",
 *   success: "#1b6e3c",
 *   error: "#b3261e",
 * };
 * ```
 * @since 0.9.0
 */
export interface IAdrModeColors {
  /** Fond de page. */
  background: string;
  /** Cartes, champs, dialogues. */
  surface: string;
  /** Texte principal. */
  text: string;
  /** Accent, employé en aplat et en texte : contraste ≥ 4,5:1 avec `background` et `surface`. */
  accent: string;
  /** Réussite (même exigence de contraste que `accent`). */
  success: string;
  /** Échec et action destructive (même exigence de contraste que `accent`). */
  error: string;
  /** Information. Par défaut : `accent`. */
  info?: string | undefined;
  /** Texte secondaire. Par défaut : `text` atténué vers `background`. */
  textSecondary?: string | undefined;
  /** Bordures et séparateurs. Par défaut : `background` teinté de `text`. */
  border?: string | undefined;
  /** En-têtes de tableau et survols. Par défaut : `background` légèrement teinté de `text`. */
  muted?: string | undefined;
}

/**
 * Palette d'un projet, passée à `createAdrTheme` : ses couleurs en mode clair et en mode sombre.
 *
 * @example
 * ```ts
 * const palette: IAdrThemePalette = { light: LIGHT_COLORS, dark: DARK_COLORS };
 * ```
 * @since 0.9.0
 */
export interface IAdrThemePalette {
  /** Couleurs du mode clair. */
  light: IAdrModeColors;
  /** Couleurs du mode sombre. Par défaut : celles du mode clair (application à un seul mode). */
  dark?: IAdrModeColors | undefined;
}

/**
 * Couleur MUI construite depuis une couleur de projet : texte lisible sur l'aplat, et survol qui
 * s'éloigne de ce texte pour que le contraste ne baisse jamais.
 *
 * @param main - Couleur.
 * @param background - Fond de page.
 * @returns Les options de la couleur.
 */
function colorOf(
  main: string,
  background: string,
): { main: string; light: string; dark: string; contrastText: string } {
  const onWhite = getContrastRatio(main, "#ffffff");
  const lightText = onWhite >= getContrastRatio(main, "#000000") || onWhite >= 4.5;
  return {
    main,
    light: mixColors(background, main, 0.14),
    dark: mixColors(main, lightText ? "#000000" : "#ffffff", 0.15),
    contrastText: lightText ? "#ffffff" : "#000000",
  };
}

/**
 * Palette MUI d'un mode à partir des couleurs d'un projet. Aucune couleur adr n'y subsiste.
 *
 * @param colors - Couleurs du projet.
 * @param mode - Mode de couleur.
 * @returns Les options de palette MUI.
 * @throws {@link Error} Si une couleur n'est pas hexadécimale.
 * @internal
 */
export function projectPaletteOf(colors: IAdrModeColors, mode: AdrColorMode): PaletteOptions {
  const { background, surface, text, accent } = colors;
  const { info = accent, muted = mixColors(background, text, 0.06) } = colors;
  const { textSecondary = mixColors(text, background, 0.3) } = colors;
  const primary = colorOf(accent, background);
  return {
    mode,
    primary,
    secondary: { main: textSecondary, contrastText: surface },
    error: colorOf(colors.error, background),
    success: colorOf(colors.success, background),
    info: colorOf(info, background),
    background: { default: background, paper: surface },
    text: { primary: text, secondary: textSecondary },
    divider: colors.border ?? mixColors(background, text, 0.15),
    action: { hover: muted, selected: primary.light },
  };
}

/**
 * Couleur `primary` construite depuis un accent.
 *
 * MUI emploie `primary.main` à la fois comme aplat et comme couleur de texte (bouton texte,
 * libellé du champ actif, lien). On prend donc le rôle « texte » de l'accent, seul garanti
 * lisible sur le fond. Quand il diffère de l'aplat (corail en clair), le texte posé dessus
 * devient blanc et le survol est assombri, pour que le contraste ne baisse jamais au survol.
 *
 * @param accent - Palette d'accent.
 * @param mode - Mode de couleur.
 * @returns Les options de la couleur `primary`.
 */
function primaryOf(
  accent: EAdrAccent,
  mode: AdrColorMode,
): { main: string; light: string; dark: string; contrastText: string } {
  const tokens = ADR_ACCENTS[accent][mode];
  const isSolid = tokens.text === tokens.main;
  return {
    main: tokens.text,
    light: tokens.soft,
    dark: isSolid ? tokens.hover : darken(tokens.text, 0.15),
    contrastText: isSolid ? tokens.contrast : "#fff",
  };
}

/**
 * Palette MUI d'un mode : neutres chauds, accent en `primary`, et couleurs d'état reprises des
 * accents adr (rouge de nest pour les erreurs, vert de misc pour les succès, bleu de react
 * pour les informations).
 *
 * @param accent - Palette d'accent.
 * @param mode - Mode de couleur.
 * @returns Les options de palette MUI.
 * @internal
 */
export function adrPaletteOf(accent: EAdrAccent, mode: AdrColorMode): PaletteOptions {
  const neutrals = ADR_NEUTRALS[mode];
  return {
    mode,
    primary: primaryOf(accent, mode),
    secondary: { main: neutrals.text2, contrastText: neutrals.surface },
    error: primaryOf("nest", mode),
    success: primaryOf("misc", mode),
    info: primaryOf("react", mode),
    background: { default: neutrals.bg, paper: neutrals.surface },
    text: { primary: neutrals.text, secondary: neutrals.text2 },
    divider: neutrals.border,
    action: { hover: neutrals.muted, selected: ADR_ACCENTS[accent][mode].soft },
  };
}
