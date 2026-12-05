import { Box, Stack, Typography } from "@mui/material";
import type { ReactElement, ReactNode } from "react";

/**
 * Props de {@link PageHeader}.
 *
 * @example
 * ```tsx
 * const props: IPageHeaderProps = { title: "Livres", overline: "Catalogue" };
 * ```
 * @since 0.3.0
 */
export interface IPageHeaderProps {
  /** Titre de la page (niveau `h1`). */
  title: ReactNode;
  /** Surtitre (section, fil d'Ariane court), en petites capitales couleur d'accent. */
  overline?: ReactNode;
  /** Description sous le titre. */
  description?: ReactNode;
  /** Actions de la page (bouton principal à droite). */
  actions?: ReactNode;
  /** Niveau de titre. Par défaut : `h1`. */
  component?: "h1" | "h2" | undefined;
}

/**
 * En-tête de page : surtitre, titre, description et actions, avec les actions sous le titre
 * sur mobile et à droite sur grand écran.
 *
 * À utiliser en haut de chaque page d'application (liste, fiche, formulaire), une seule fois
 * par page pour garder un seul `h1`.
 *
 * @param props - Voir {@link IPageHeaderProps}.
 * @returns L'en-tête.
 * @example
 * ```tsx
 * <PageHeader overline="Catalogue" title="Livres" description="1 240 titres" actions={<Button variant="contained">Ajouter un livre</Button>} />
 * ```
 * @since 0.3.0
 */
export function PageHeader({
  title,
  overline,
  description,
  actions,
  component = "h1",
}: IPageHeaderProps): ReactElement {
  return (
    <Stack
      component="header"
      direction={{ xs: "column", sm: "row" }}
      spacing={2}
      sx={{ justifyContent: "space-between", alignItems: { xs: "stretch", sm: "flex-end" }, mb: 3 }}
    >
      <Box sx={{ minWidth: 0 }}>
        {overline ? (
          <Typography variant="overline" component="p" color="primary">
            {overline}
          </Typography>
        ) : null}
        <Typography component={component} variant="h4">
          {title}
        </Typography>
        {description ? (
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {description}
          </Typography>
        ) : null}
      </Box>
      {actions ? (
        <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
          {actions}
        </Stack>
      ) : null}
    </Stack>
  );
}
