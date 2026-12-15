import { IconButton, Tooltip } from "@mui/material";
import type { ReactElement, ReactNode } from "react";

/**
 * Props de {@link IconAction}.
 *
 * @internal
 */
export interface IIconActionProps {
  /** Nom accessible et infobulle. */
  readonly label: string;
  /** Icône décorative. */
  readonly icon: ReactNode;
  /** Action. */
  readonly onClick: () => void;
  /** Bouton indisponible. */
  readonly disabled?: boolean;
  /** État d'un bouton bascule (`aria-pressed`) ; absent pour une simple action. */
  readonly pressed?: boolean;
  /** Couleur MUI (`error` pour une suppression). */
  readonly color?: "default" | "primary" | "error";
}

/**
 * Bouton icône avec infobulle et nom accessible. L'infobulle entoure un `<span>` : MUI ne
 * l'attache pas à un bouton désactivé, qui n'émet plus d'événements. `describeChild` évite que
 * MUI pose aussi un `aria-label` sur ce `<span>` (attribut interdit sur un élément générique) :
 * le nom vient du bouton lui-même.
 *
 * @param props - Voir {@link IIconActionProps}.
 * @returns Le bouton.
 * @internal
 */
export function IconAction(props: IIconActionProps): ReactElement {
  const { label, icon, onClick, disabled, pressed, color = "default" } = props;
  return (
    <Tooltip title={label} describeChild>
      <span>
        <IconButton
          aria-label={label}
          aria-pressed={pressed}
          size="small"
          color={pressed ? "primary" : color}
          disabled={disabled}
          onClick={onClick}
        >
          {icon}
        </IconButton>
      </span>
    </Tooltip>
  );
}
