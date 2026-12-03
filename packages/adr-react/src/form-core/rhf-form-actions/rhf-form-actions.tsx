import { Stack } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import type { ReactElement, ReactNode } from "react";

import { mergeSx } from "../../mui-shared";

/**
 * Props de {@link RHFFormActions}.
 *
 * @example
 * ```tsx
 * const props: IRHFFormActionsProps = { align: "space-between", children: null };
 * ```
 * @since 0.3.0
 */
export interface IRHFFormActionsProps {
  /** Boutons du formulaire, de l'action secondaire à l'action principale. */
  children: ReactNode;
  /** Alignement horizontal sur grand écran. Par défaut : `end` (à droite). */
  align?: "start" | "end" | "space-between" | undefined;
  /** Styles MUI de la barre. */
  sx?: SxProps<Theme> | undefined;
}

const JUSTIFY = { start: "flex-start", end: "flex-end", "space-between": "space-between" } as const;

/**
 * Barre d'actions d'un formulaire : boutons alignés en ligne sur grand écran, empilés en pleine
 * largeur sur mobile (≤ 600 px) avec l'action principale en premier, comme le prévoient les
 * conventions d'UI.
 *
 * À placer en fin de `RHFForm`, avec les boutons dans l'ordre de lecture : secondaire puis principal.
 *
 * @param props - Voir {@link IRHFFormActionsProps}.
 * @returns La barre d'actions.
 * @example
 * ```tsx
 * <RHFFormActions>
 *   <RHFResetButton />
 *   <RHFSubmitButton />
 * </RHFFormActions>
 * ```
 * @since 0.3.0
 */
export function RHFFormActions({
  children,
  align = "end",
  sx,
}: IRHFFormActionsProps): ReactElement {
  return (
    <Stack
      direction={{ xs: "column-reverse", sm: "row" }}
      spacing={1}
      useFlexGap
      sx={mergeSx(
        { justifyContent: JUSTIFY[align], "& > *": { width: { xs: "100%", sm: "auto" } } },
        sx,
      )}
    >
      {children}
    </Stack>
  );
}
