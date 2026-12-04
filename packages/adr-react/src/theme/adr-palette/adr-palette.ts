import { darken, type PaletteOptions } from "@mui/material/styles";

import type { EAdrAccent } from "../adr-accent";
import { ADR_ACCENTS, ADR_NEUTRALS, type AdrColorMode } from "../adr-tokens";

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
 * palettes du skill (rouge de nest pour les erreurs, vert de misc pour les succès, bleu de react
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
