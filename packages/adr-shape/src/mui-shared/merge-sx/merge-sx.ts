import type { SxProps, Theme } from "@mui/material";

/**
 * Fusionne des styles `sx`, dans l'ordre : ceux de l'application, passés en dernier, l'emportent
 * sur ceux du composant.
 *
 * @param parts - Styles (`undefined` ignoré).
 * @returns Les styles, pour la prop `sx`.
 * @internal
 */
export function mergeSx(...parts: readonly (SxProps<Theme> | undefined)[]): SxProps<Theme> {
  return parts.flatMap((part) => {
    if (part === undefined) return [];
    return Array.isArray(part) ? (part as unknown[]) : [part];
  }) as SxProps<Theme>;
}
