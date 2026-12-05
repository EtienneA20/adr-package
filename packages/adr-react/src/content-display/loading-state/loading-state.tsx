import { Box, Skeleton, Stack } from "@mui/material";
import type { ReactElement } from "react";

import { VisuallyHidden } from "../../ui";

/**
 * Props de {@link LoadingState}.
 *
 * @example
 * ```tsx
 * const props: ILoadingStateProps = { variant: "table", rows: 5 };
 * ```
 * @since 0.3.0
 */
export interface ILoadingStateProps {
  /** Forme du contenu attendu, pour éviter un saut de mise en page. Par défaut : `list`. */
  variant?: "list" | "table" | "cards" | "text" | undefined;
  /** Nombre de lignes (ou de cartes) simulées. Par défaut 3. */
  rows?: number | undefined;
  /** Texte annoncé aux lecteurs d'écran. Par défaut : « Chargement… ». */
  label?: string | undefined;
}

/**
 * Un élément simulé du contenu attendu.
 *
 * @param props - Forme du contenu.
 * @returns Le squelette d'un élément.
 */
function Placeholder(props: { variant: NonNullable<ILoadingStateProps["variant"]> }): ReactElement {
  if (props.variant === "cards") return <Skeleton variant="rounded" height={120} />;
  if (props.variant === "table") return <Skeleton variant="rectangular" height={36} />;
  if (props.variant === "text") return <Skeleton variant="text" />;
  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
      <Skeleton variant="circular" width={32} height={32} />
      <Box sx={{ flex: 1 }}>
        <Skeleton variant="text" width="60%" />
        <Skeleton variant="text" width="40%" />
      </Box>
    </Stack>
  );
}

/**
 * Squelette de chargement à la forme du contenu attendu (liste, tableau, cartes, texte),
 * annoncé une fois aux lecteurs d'écran (rôle `status`) ; les formes elles-mêmes sont masquées.
 *
 * À utiliser pendant le premier chargement d'une donnée. Pour un rechargement (contenu déjà
 * affiché), préférer un indicateur discret qui ne remplace pas le contenu.
 *
 * @param props - Voir {@link ILoadingStateProps}.
 * @returns Le squelette.
 * @example
 * ```tsx
 * if (isPending) return <LoadingState variant="cards" rows={6} />;
 * ```
 * @since 0.3.0
 */
export function LoadingState({
  variant = "list",
  rows = 3,
  label = "Chargement…",
}: ILoadingStateProps): ReactElement {
  const items = Array.from({ length: rows }, (_, index) => `squelette-${String(index)}`);
  return (
    <Box role="status" aria-live="polite">
      <VisuallyHidden>{label}</VisuallyHidden>
      <Box
        aria-hidden="true"
        sx={
          variant === "cards"
            ? {
                display: "grid",
                gap: 2,
                gridTemplateColumns: "repeat(auto-fit, minmax(16rem, 1fr))",
              }
            : { display: "grid", gap: 1 }
        }
      >
        {items.map((key) => (
          <Placeholder key={key} variant={variant} />
        ))}
      </Box>
    </Box>
  );
}
