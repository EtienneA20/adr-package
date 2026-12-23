import { Button, type ButtonProps } from "@mui/material";
import type { ReactElement, ReactNode } from "react";

/**
 * Props de {@link ViewerBarButton}.
 *
 * @internal
 */
export interface IViewerBarButtonProps extends Pick<
  ButtonProps,
  "onClick" | "aria-expanded" | "aria-haspopup" | "aria-controls"
> {
  /** Texte visible, qui nomme aussi le bouton. */
  readonly label: string;
  /** Icône. */
  readonly icon: ReactNode;
  /** Icône au-dessus du texte, boutons de même largeur (barre d'un petit écran). */
  readonly stacked?: boolean | undefined;
}

/**
 * Bouton des barres de la vue 3D : une icône et son texte, jamais une icône seule.
 *
 * @param props - Texte, icône, disposition et action.
 * @returns Le bouton.
 * @internal
 */
export function ViewerBarButton({
  label,
  icon,
  stacked = false,
  ...button
}: IViewerBarButtonProps): ReactElement {
  const layout = stacked
    ? { minHeight: 60, px: 0.25, gap: 0.5, flex: "1 1 0", flexDirection: "column" }
    : { minHeight: 44, px: 1.75, gap: 1, flex: "none", flexDirection: "row" };
  return (
    <Button
      {...button}
      color="inherit"
      sx={{
        ...layout,
        minWidth: 0,
        fontSize: stacked ? "0.8125rem" : "0.875rem",
        lineHeight: 1.2,
        whiteSpace: "nowrap",
      }}
    >
      {icon}
      {label}
    </Button>
  );
}
