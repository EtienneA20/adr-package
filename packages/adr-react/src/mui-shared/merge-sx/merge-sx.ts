import type { SxProps, Theme } from "@mui/material/styles";

/**
 * Fusionne des styles `sx` (objets, fonctions ou tableaux) en un seul tableau, dans l'ordre :
 * les derniers l'emportent. Sert à ajouter le `sx` du consommateur après les styles d'un
 * composant sans perdre ni l'un ni l'autre.
 *
 * @param parts - Styles à fusionner (`undefined` ignoré).
 * @returns Le tableau de styles, accepté par la prop `sx` de MUI.
 * @internal
 */
export function mergeSx(...parts: (SxProps<Theme> | undefined)[]): SxProps<Theme> {
  return parts.flatMap((part) => {
    if (part === undefined) return [];
    return Array.isArray(part) ? (part as unknown[]) : [part];
  }) as SxProps<Theme>;
}
