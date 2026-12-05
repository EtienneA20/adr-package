import { Box, Typography } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import type { ReactElement, ReactNode } from "react";

import { mergeSx } from "../../mui-shared";

/**
 * Props de {@link EmptyState}.
 *
 * @example
 * ```tsx
 * const props: IEmptyStateProps = { title: "Aucun livre", description: "Ajoutez votre premier livre." };
 * ```
 * @since 0.3.0
 */
export interface IEmptyStateProps {
  /** Message principal (« Aucun livre »). */
  title: ReactNode;
  /** Explication ou piste (« Modifiez les filtres ou ajoutez un livre. »). */
  description?: ReactNode;
  /** Illustration ou icône décorative, au-dessus du titre (masquée aux lecteurs d'écran). */
  icon?: ReactNode;
  /** Action proposée (bouton « Ajouter un livre », lien « Effacer les filtres »). */
  action?: ReactNode;
  /** Styles MUI du bloc. */
  sx?: SxProps<Theme> | undefined;
}

/**
 * État vide d'une liste, d'une recherche ou d'une page : message, explication et action
 * proposée, centrés dans un bloc à bordure discrète.
 *
 * À utiliser quand une liste n'a aucun élément, en distinguant « aucune donnée » (proposer de
 * créer) de « aucun résultat » (proposer d'élargir la recherche).
 *
 * @param props - Voir {@link IEmptyStateProps}.
 * @returns Le bloc d'état vide.
 * @example
 * ```tsx
 * <EmptyState title="Aucun résultat" description="Essayez un autre mot-clé." action={<Button onClick={reset}>Effacer la recherche</Button>} />
 * ```
 * @since 0.3.0
 */
export function EmptyState({
  title,
  description,
  icon,
  action,
  sx,
}: IEmptyStateProps): ReactElement {
  return (
    <Box
      sx={mergeSx(
        {
          display: "grid",
          justifyItems: "center",
          gap: 1,
          p: 4,
          textAlign: "center",
          border: 1,
          borderColor: "divider",
          borderRadius: 1,
        },
        sx,
      )}
    >
      {icon ? (
        <Box aria-hidden="true" sx={{ color: "text.secondary", fontSize: 40, lineHeight: 1 }}>
          {icon}
        </Box>
      ) : null}
      <Typography component="p" variant="subtitle1" sx={{ fontWeight: 600 }}>
        {title}
      </Typography>
      {description ? (
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      ) : null}
      {action ? <Box sx={{ mt: 1 }}>{action}</Box> : null}
    </Box>
  );
}
