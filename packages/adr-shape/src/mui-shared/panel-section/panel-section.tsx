import { Box, Stack, Typography } from "@mui/material";
import { type ReactElement, type ReactNode, useId } from "react";

/**
 * Props de {@link PanelSection}.
 *
 * @internal
 */
export interface IPanelSectionProps {
  /** Titre du panneau (aussi nom accessible de la région). */
  readonly title: string;
  /** Actions à droite du titre (boutons icônes). */
  readonly actions?: ReactNode;
  /** Contenu du panneau. */
  readonly children?: ReactNode;
}

/**
 * Cadre commun des panneaux : une `<section>` nommée par son titre (`aria-labelledby`), pour
 * que chaque panneau soit un repère de navigation des lecteurs d'écran.
 *
 * @param props - Voir {@link IPanelSectionProps}.
 * @returns La section.
 * @internal
 */
export function PanelSection({ title, actions, children }: IPanelSectionProps): ReactElement {
  const id = useId();
  return (
    <Box
      component="section"
      aria-labelledby={id}
      sx={{
        p: 2,
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        bgcolor: "background.paper",
      }}
    >
      <Stack
        direction="row"
        sx={{ alignItems: "center", justifyContent: "space-between", mb: 1.5 }}
      >
        <Typography id={id} component="h2" variant="subtitle2">
          {title}
        </Typography>
        {actions}
      </Stack>
      {children}
    </Box>
  );
}
