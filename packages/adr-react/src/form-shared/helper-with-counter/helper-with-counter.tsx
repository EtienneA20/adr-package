import { Box } from "@mui/material";
import type { ReactNode } from "react";

/**
 * Texte sous un champ suivi d'un compteur de caractères (« 12 / 200 »), aligné à droite.
 *
 * @param helperText - Texte d'aide ou message d'erreur.
 * @param length - Nombre de caractères saisis.
 * @param maxLength - Nombre maximal de caractères.
 * @returns Le contenu du texte sous le champ.
 * @internal
 */
export function helperWithCounter(
  helperText: ReactNode,
  length: number,
  maxLength: number,
): ReactNode {
  return (
    <Box component="span" sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
      <span>{helperText}</span>
      <Box component="span" sx={{ flexShrink: 0 }} aria-hidden="true">
        {length} / {maxLength}
      </Box>
    </Box>
  );
}
