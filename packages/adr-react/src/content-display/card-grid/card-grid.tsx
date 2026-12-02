import { Box } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import type { ReactElement, ReactNode } from "react";

import { mergeSx } from "../../mui-shared";

/**
 * Props de {@link CardGrid}.
 *
 * @example
 * ```tsx
 * const props: ICardGridProps = { minWidth: "18rem", children: null };
 * ```
 * @since 0.3.0
 */
export interface ICardGridProps {
  /** Cartes (une liste : chaque enfant devient un élément `<li>`). */
  children: ReactNode;
  /** Largeur minimale d'une carte avant de passer à la ligne. Par défaut : `16rem`. */
  minWidth?: string | undefined;
  /** Nom accessible de la liste (« Livres disponibles »). */
  label?: string | undefined;
  /** Styles MUI de la grille. */
  sx?: SxProps<Theme> | undefined;
}

/**
 * Grille responsive de cartes, en liste sémantique (`<ul>` / `<li>`) : autant de colonnes que la
 * largeur le permet (`repeat(auto-fit, minmax(16rem, 1fr))`), une seule sur mobile, sans media
 * query.
 *
 * À utiliser pour une vue en cartes (catalogue, tableau de bord). Pour comparer des valeurs
 * ligne à ligne : `DataTable`.
 *
 * @param props - Voir {@link ICardGridProps}.
 * @returns La grille.
 * @example
 * ```tsx
 * <CardGrid label="Livres">
 *   {books.map((book) => <BookCard key={book.id} book={book} />)}
 * </CardGrid>
 * ```
 * @since 0.3.0
 */
export function CardGrid({
  children,
  minWidth = "16rem",
  label,
  sx,
}: ICardGridProps): ReactElement {
  return (
    <Box
      component="ul"
      aria-label={label}
      sx={mergeSx(
        {
          listStyle: "none",
          m: 0,
          p: 0,
          display: "grid",
          gap: 2,
          gridTemplateColumns: `repeat(auto-fit, minmax(min(${minWidth}, 100%), 1fr))`,
          "& > li": { minWidth: 0, display: "grid" },
        },
        sx,
      )}
    >
      {(Array.isArray(children) ? children : [children]).map((child, index) => (
        // Position dans la grille : les clés des cartes sont portées par les enfants eux-mêmes.
        <li key={`carte-${String(index)}`}>{child}</li>
      ))}
    </Box>
  );
}
