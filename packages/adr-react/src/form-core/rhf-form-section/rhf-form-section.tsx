import { Box, Typography } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import type { ReactElement, ReactNode } from "react";

import { mergeSx } from "../../mui-shared";

/**
 * Props de {@link RHFFormSection}.
 *
 * @example
 * ```tsx
 * const props: IRHFFormSectionProps = { title: "Auteur", columns: 2, children: null };
 * ```
 * @since 0.3.0
 */
export interface IRHFFormSectionProps {
  /** Titre de la section (légende du groupe, lue par les lecteurs d'écran). */
  title: ReactNode;
  /** Texte d'explication sous le titre. */
  description?: ReactNode;
  /** Nombre de colonnes de champs sur grand écran (une seule sur mobile). Par défaut 1. */
  columns?: 1 | 2 | 3 | undefined;
  /** Désactive tous les champs natifs de la section (`<fieldset disabled>`). */
  disabled?: boolean | undefined;
  /** Champs de la section. */
  children: ReactNode;
  /** Styles MUI du groupe. */
  sx?: SxProps<Theme> | undefined;
}

/**
 * Groupe de champs liés (`<fieldset>` et `<legend>`) avec un titre, une explication et une
 * grille de champs responsive.
 *
 * À utiliser pour structurer un long formulaire en blocs (« Identité », « Adresse ») : les
 * lecteurs d'écran annoncent le titre du groupe en entrant dans un champ.
 *
 * @param props - Voir {@link IRHFFormSectionProps}.
 * @returns Le groupe de champs.
 * @example
 * ```tsx
 * <RHFFormSection title="Auteur" description="Tel qu'imprimé sur la couverture." columns={2}>
 *   <RHFTextField name="firstName" label="Prénom" />
 *   <RHFTextField name="lastName" label="Nom" />
 * </RHFFormSection>
 * ```
 * @since 0.3.0
 */
export function RHFFormSection({
  title,
  description,
  columns = 1,
  disabled,
  children,
  sx,
}: IRHFFormSectionProps): ReactElement {
  return (
    <Box
      component="fieldset"
      disabled={disabled}
      sx={mergeSx({ border: 0, m: 0, p: 0, minWidth: 0 }, sx)}
    >
      <Typography component="legend" variant="h6" sx={{ p: 0, mb: description ? 0.5 : 1.5 }}>
        {title}
      </Typography>
      {description ? (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          {description}
        </Typography>
      ) : null}
      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: `repeat(${columns}, minmax(0, 1fr))` },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
