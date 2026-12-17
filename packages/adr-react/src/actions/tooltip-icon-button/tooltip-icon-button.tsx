import { IconButton, type IconButtonProps, Tooltip, type TooltipProps } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import type { MouseEvent, ReactElement, ReactNode } from "react";

/**
 * Props de {@link TooltipIconButton}.
 *
 * @example
 * ```tsx
 * const props: ITooltipIconButtonProps = { label: "Supprimer", icon: <DeleteIcon />, onClick: remove };
 * ```
 * @since 0.7.0
 */
export interface ITooltipIconButtonProps {
  /** Nom accessible du bouton, et texte de l'infobulle sauf `tooltip`. */
  label: string;
  /** Icône, décorative (`aria-hidden` conseillé) : le nom vient de `label`. */
  icon: ReactNode;
  /** Action du bouton. */
  onClick?: ((event: MouseEvent<HTMLButtonElement>) => void) | undefined;
  /**
   * Texte de l'infobulle, s'il diffère du nom accessible : le nom peut préciser l'élément visé
   * (« Supprimer « Dune » ») quand l'infobulle reste courte (« Supprimer »).
   */
  tooltip?: ReactNode;
  /** Bouton désactivé : l'infobulle reste affichée au survol. */
  disabled?: boolean | undefined;
  /**
   * État d'un bouton bascule (`aria-pressed`), affiché en couleur principale quand il est
   * enfoncé. Absent : simple action.
   */
  pressed?: boolean | undefined;
  /** Couleur MUI (`error` pour une suppression). Par défaut `default`. */
  color?: IconButtonProps["color"];
  /** Taille du bouton. Par défaut `small`. */
  size?: "small" | "medium" | "large" | undefined;
  /** Position de l'infobulle. Par défaut en bas. */
  placement?: TooltipProps["placement"] | undefined;
  /** Type du bouton natif. Par défaut `button` (n'envoie pas de formulaire). */
  type?: "button" | "submit" | "reset" | undefined;
  /** Styles MUI du bouton. */
  sx?: SxProps<Theme> | undefined;
}

/**
 * Bouton icône avec infobulle et nom accessible, qui garde son infobulle quand il est
 * désactivé, et peut servir de bouton bascule (`aria-pressed`).
 *
 * À utiliser pour toute action représentée par une icône seule : barre d'outils, en-tête de
 * panneau, ligne de liste. Pourquoi l'enveloppe : MUI n'attache pas d'infobulle à un bouton
 * désactivé (il n'émet plus d'événements), d'où le `<span>` ; et `describeChild` évite que MUI
 * pose un `aria-label` sur ce `<span>` (attribut interdit sur un élément générique), le nom
 * venant du bouton lui-même.
 *
 * @param props - Voir {@link ITooltipIconButtonProps}.
 * @returns Le bouton et son infobulle.
 * @example
 * ```tsx
 * <TooltipIconButton label="Aimantation" icon={<MagnetIcon />} pressed={snap} onClick={toggleSnap} />
 * ```
 * @since 0.7.0
 */
export function TooltipIconButton(props: ITooltipIconButtonProps): ReactElement {
  const { label, pressed, color = "default" } = props;
  return (
    <Tooltip title={props.tooltip ?? label} placement={props.placement} describeChild>
      <span>
        <IconButton
          type={props.type ?? "button"}
          aria-label={label}
          aria-pressed={pressed}
          size={props.size ?? "small"}
          color={pressed === true ? "primary" : color}
          disabled={props.disabled}
          onClick={props.onClick}
          sx={props.sx}
        >
          {props.icon}
        </IconButton>
      </span>
    </Tooltip>
  );
}
