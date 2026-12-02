import { highlightMatches } from "@etiennea20/adr-misc";
import { Box } from "@mui/material";
import type { ReactElement } from "react";

/**
 * Props de {@link Highlight}.
 *
 * @example
 * ```tsx
 * const props: IHighlightProps = { text: "Les Misérables", query: "mise" };
 * ```
 * @since 0.3.0
 */
export interface IHighlightProps {
  /** Texte à afficher. */
  text: string;
  /** Recherche dont les mots sont surlignés (sans tenir compte de la casse ni des accents). */
  query: string;
}

/**
 * Affiche un texte en surlignant les mots d'une recherche (`<mark>`, fond teinté de l'accent),
 * sans tenir compte de la casse ni des accents (« mise » trouve « Misérables »).
 *
 * À utiliser dans les résultats d'une recherche (`q` du contrat de liste) pour montrer pourquoi
 * un élément correspond.
 *
 * @param props - Voir {@link IHighlightProps}.
 * @returns Le texte, passages trouvés surlignés.
 * @example
 * ```tsx
 * <Highlight text={book.title} query={search.q ?? ""} />
 * ```
 * @since 0.3.0
 */
export function Highlight({ text, query }: IHighlightProps): ReactElement {
  const segments = highlightMatches(text, query);
  return (
    <>
      {segments.map((segment, index) =>
        segment.match ? (
          <Box
            component="mark"
            key={`${String(index)}-${segment.text}`}
            sx={{ bgcolor: "action.selected", color: "inherit", borderRadius: 0.5, px: 0.25 }}
          >
            {segment.text}
          </Box>
        ) : (
          <span key={`${String(index)}-${segment.text}`}>{segment.text}</span>
        ),
      )}
    </>
  );
}
