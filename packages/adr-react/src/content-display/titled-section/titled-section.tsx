import { Box, Stack, Typography } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import { type ReactElement, type ReactNode, useId } from "react";

import { mergeSx } from "../../mui-shared";

/**
 * Props de {@link TitledSection}.
 *
 * @example
 * ```tsx
 * const props: ITitledSectionProps = { title: "Emprunts en cours", headingLevel: 2, children: null };
 * ```
 * @since 0.7.0
 */
export interface ITitledSectionProps {
  /** Titre de la section, aussi nom accessible de la région. */
  title: ReactNode;
  /**
   * Niveau du titre (`h2` à `h6`), selon la place de la section dans la page. Par défaut 2 (sous
   * le `h1` de `PageHeader`).
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
  /** Texte d'explication sous le titre. */
  description?: ReactNode;
  /** Actions à droite du titre (boutons icônes, bouton secondaire). */
  actions?: ReactNode;
  /** `outlined` (par défaut) : carte bordée ; `plain` : sans cadre ni marge intérieure. */
  variant?: "outlined" | "plain" | undefined;
  /** `small` : titre et marges resserrés (panneaux latéraux). Par défaut `medium`. */
  size?: "small" | "medium" | undefined;
  /** Contenu de la section. */
  children?: ReactNode;
  /** Identifiant de la section (ancre de lien). */
  id?: string | undefined;
  /** Styles MUI de la section. */
  sx?: SxProps<Theme> | undefined;
}

/** Élément de titre de chaque niveau. */
const HEADINGS = { 2: "h2", 3: "h3", 4: "h4", 5: "h5", 6: "h6" } as const;

/**
 * Zone de l'interface nommée par son titre : une `<section>` reliée à son titre
 * (`aria-labelledby`), donc un repère de navigation pour les lecteurs d'écran, avec une
 * description et des actions facultatives, en carte bordée ou sans cadre.
 *
 * À utiliser pour découper un écran en zones (panneau d'inspecteur, bloc d'une fiche, encart
 * d'un tableau de bord), avec parcimonie : trop de régions nommées gênent la navigation. Pour
 * grouper des **champs** d'un formulaire, utiliser `RHFFormSection` (`<fieldset>`, titre
 * annoncé en entrant dans un champ) : une `TitledSection` peut contenir un formulaire et ses
 * `RHFFormSection`. Pour le titre de la page, `PageHeader`.
 *
 * @param props - Voir {@link ITitledSectionProps}.
 * @returns La section.
 * @example
 * ```tsx
 * <TitledSection title="Emprunts en cours" actions={<Button>Tout rendre</Button>}>
 *   <LoanList />
 * </TitledSection>
 * ```
 * @since 0.7.0
 */
export function TitledSection(props: ITitledSectionProps): ReactElement {
  const { title, headingLevel = 2, description, actions, variant = "outlined" } = props;
  const titleId = useId();
  const small = props.size === "small";
  const outlined = variant === "outlined";
  return (
    <Box
      component="section"
      id={props.id}
      aria-labelledby={titleId}
      sx={mergeSx(
        outlined
          ? {
              p: small ? 2 : 3,
              border: 1,
              borderColor: "divider",
              borderRadius: 1,
              bgcolor: "background.paper",
            }
          : {},
        props.sx,
      )}
    >
      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: "center", justifyContent: "space-between", mb: small ? 1.5 : 2 }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            id={titleId}
            component={HEADINGS[headingLevel]}
            variant={small ? "subtitle2" : "h6"}
          >
            {title}
          </Typography>
          {description ? (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {description}
            </Typography>
          ) : null}
        </Box>
        {actions ? (
          <Stack direction="row" spacing={0.5} sx={{ flexShrink: 0 }}>
            {actions}
          </Stack>
        ) : null}
      </Stack>
      {props.children}
    </Box>
  );
}
