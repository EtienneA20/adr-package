import { Box, Tooltip } from "@mui/material";
import type { ReactElement } from "react";

/**
 * Props de {@link TruncatedText}.
 *
 * @example
 * ```tsx
 * const props: ITruncatedTextProps = { text: book.summary, lines: 2 };
 * ```
 * @since 0.3.0
 */
export interface ITruncatedTextProps {
  /** Texte complet. */
  text: string;
  /** Nombre de lignes affichées avant les points de suspension. Par défaut 1. */
  lines?: number | undefined;
}

/**
 * Texte coupé par des points de suspension après un nombre de lignes, le texte complet restant
 * lisible en info-bulle (au survol et au focus clavier) et pour les lecteurs d'écran.
 *
 * À utiliser dans une cellule de tableau ou une carte de taille fixe (titre long, résumé). Pas
 * pour une information indispensable qu'il faudrait lire en entier.
 *
 * @param props - Voir {@link ITruncatedTextProps}.
 * @returns Le texte coupé.
 * @example
 * ```tsx
 * <TruncatedText text={book.summary} lines={2} />
 * ```
 * @since 0.3.0
 */
export function TruncatedText({ text, lines = 1 }: ITruncatedTextProps): ReactElement {
  return (
    <Tooltip title={text} describeChild>
      <Box
        component="span"
        tabIndex={0}
        sx={{
          display: "-webkit-box",
          overflow: "hidden",
          // Marqué déprécié par csstype, mais requis par -webkit-line-clamp tant que la
          // propriété standard line-clamp n'est pas prise en charge par les navigateurs.
          // eslint-disable-next-line @typescript-eslint/no-deprecated
          WebkitBoxOrient: "vertical",
          WebkitLineClamp: lines,
          overflowWrap: "anywhere",
        }}
      >
        {text}
      </Box>
    </Tooltip>
  );
}
