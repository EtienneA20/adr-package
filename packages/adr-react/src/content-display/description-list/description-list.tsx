import { Box, Typography } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import type { ReactElement, ReactNode } from "react";

import { mergeSx } from "../../mui-shared";

/**
 * Une ligne de {@link DescriptionList}.
 *
 * @example
 * ```tsx
 * const item: IDescriptionItem = { label: "Auteur", value: "Victor Hugo" };
 * ```
 * @since 0.3.0
 */
export interface IDescriptionItem {
  /** Libellé (terme décrit). */
  label: ReactNode;
  /** Valeur ; `null`, `undefined` ou `""` affichent « — ». */
  value: ReactNode;
  /** Occupe toute la largeur de la grille (texte long). */
  fullWidth?: boolean | undefined;
}

/**
 * Props de {@link DescriptionList}.
 *
 * @example
 * ```tsx
 * const props: IDescriptionListProps = { items: [{ label: "Titre", value: "Dune" }], columns: 2 };
 * ```
 * @since 0.3.0
 */
export interface IDescriptionListProps {
  /** Lignes libellé / valeur, dans l'ordre d'affichage. */
  items: readonly IDescriptionItem[];
  /** Nombre de colonnes sur grand écran (une seule sur mobile). Par défaut 1. */
  columns?: 1 | 2 | 3 | undefined;
  /** Styles MUI de la liste. */
  sx?: SxProps<Theme> | undefined;
}

/**
 * Affiche les propriétés d'un élément (fiche de détail) en liste de description sémantique
 * (`<dl>`, `<dt>`, `<dd>`) : libellé discret au-dessus de sa valeur, grille responsive, « — »
 * pour une valeur absente.
 *
 * À utiliser pour la page de détail d'une ressource (livre, adhérent, prêt). Les valeurs se
 * composent avec `DateText`, `StatusChip`, `CopyableText`…
 *
 * @param props - Voir {@link IDescriptionListProps}.
 * @returns La liste de description.
 * @example
 * ```tsx
 * <DescriptionList
 *   columns={2}
 *   items={[
 *     { label: "Titre", value: book.title },
 *     { label: "Parution", value: <DateText value={book.publishedAt} /> },
 *   ]}
 * />
 * ```
 * @since 0.3.0
 */
export function DescriptionList({ items, columns = 1, sx }: IDescriptionListProps): ReactElement {
  return (
    <Box
      component="dl"
      sx={mergeSx(
        {
          m: 0,
          display: "grid",
          gap: 2,
          gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: `repeat(${columns}, minmax(0, 1fr))` },
        },
        sx,
      )}
    >
      {items.map((item, index) => (
        <Box
          // Les lignes sont fixes et ordonnées : l'index identifie la ligne.
          key={`ligne-${String(index)}`}
          sx={{ minWidth: 0, gridColumn: item.fullWidth ? "1 / -1" : undefined }}
        >
          <Typography component="dt" variant="body2" color="text.secondary">
            {item.label}
          </Typography>
          <Typography component="dd" sx={{ m: 0, overflowWrap: "anywhere" }}>
            {item.value === null || item.value === undefined || item.value === ""
              ? "—"
              : item.value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
