import { Button, IconButton, Stack, type SxProps, type Theme, Tooltip } from "@mui/material";
import type { ReactElement, ReactNode } from "react";

import { CopyIcon, DeleteIcon, EditIcon, VisibilityIcon } from "../../icons";
import { ERowActionKind } from "../row-action-kind";

/**
 * Action d'une ligne, affichée par {@link RowActions}.
 *
 * @example
 * ```ts
 * const action: IRowAction = { kind: ERowActionKind.DELETE, label: "Supprimer", onClick: remove };
 * ```
 * @since 0.4.0
 */
export interface IRowAction {
  /** Nom de l'action (« Modifier »), affiché en infobulle et repris dans le nom accessible. */
  label: string;
  /** Appelée au clic. */
  onClick: () => void;
  /** Action courante : icône intégrée, et rouge pour une suppression. */
  kind?: ERowActionKind | undefined;
  /** Icône personnalisée, prioritaire sur celle de `kind`. Sans icône, le bouton affiche `label`. */
  icon?: ReactNode;
  /** Bouton désactivé (droit manquant, élément verrouillé). */
  disabled?: boolean | undefined;
  /** Action masquée (préférer `disabled` si l'utilisateur doit savoir qu'elle existe). */
  hidden?: boolean | undefined;
}

/**
 * Props de {@link RowActions}.
 *
 * @example
 * ```tsx
 * const props: IRowActionsProps = { itemName: book.title, actions: [] };
 * ```
 * @since 0.4.0
 */
export interface IRowActionsProps {
  /** Nom de l'élément de la ligne (« Dune »), repris dans le nom accessible de chaque bouton. */
  itemName: string;
  /** Actions, dans l'ordre d'affichage. */
  actions: readonly IRowAction[];
  /** Désactive toutes les actions (élément en cours de modification : `isPending(id)`). */
  disabled?: boolean | undefined;
  /**
   * Nom accessible d'un bouton. Par défaut : « Modifier « Dune » ».
   *
   * @param label - Nom de l'action.
   * @param itemName - Nom de l'élément.
   * @returns Le nom accessible.
   */
  formatLabel?: ((label: string, itemName: string) => string) | undefined;
  /** Styles supplémentaires du groupe. */
  sx?: SxProps<Theme> | undefined;
}

const KIND_ICONS: Readonly<Record<ERowActionKind, ReactNode>> = {
  [ERowActionKind.VIEW]: <VisibilityIcon fontSize="small" aria-hidden />,
  [ERowActionKind.EDIT]: <EditIcon fontSize="small" aria-hidden />,
  [ERowActionKind.DUPLICATE]: <CopyIcon fontSize="small" aria-hidden />,
  [ERowActionKind.DELETE]: <DeleteIcon fontSize="small" aria-hidden />,
};

const defaultFormatLabel = (label: string, itemName: string): string => `${label} « ${itemName} »`;

/**
 * Bouton d'une action : icône avec infobulle, ou texte sans icône.
 *
 * @param props - Action, nom accessible et état.
 * @returns Le bouton.
 */
function RowActionButton(props: {
  action: IRowAction;
  name: string;
  disabled: boolean;
}): ReactElement {
  const { action, name, disabled } = props;
  const icon = action.icon ?? (action.kind ? KIND_ICONS[action.kind] : undefined);
  const color = action.kind === ERowActionKind.DELETE ? "error" : "default";
  const isDisabled = disabled || action.disabled === true;
  if (!icon) {
    return (
      <Button size="small" onClick={action.onClick} disabled={isDisabled} aria-label={name}>
        {action.label}
      </Button>
    );
  }
  return (
    <Tooltip title={action.label}>
      <span>
        <IconButton
          size="small"
          color={color}
          onClick={action.onClick}
          disabled={isDisabled}
          aria-label={name}
        >
          {icon}
        </IconButton>
      </span>
    </Tooltip>
  );
}

/**
 * Boutons d'action d'une ligne de liste ou de tableau (voir, modifier, supprimer…) : icônes
 * intégrées, infobulles, et nom accessible qui nomme l'élément (« Supprimer « Dune » »), pour
 * qu'un lecteur d'écran distingue les boutons des différentes lignes.
 *
 * À utiliser dans la dernière colonne d'un tableau ou l'action secondaire d'un élément de liste.
 * Au-delà de trois ou quatre actions, préférer un menu.
 *
 * @param props - Voir {@link IRowActionsProps}.
 * @returns Le groupe de boutons.
 * @example
 * ```tsx
 * <RowActions
 *   itemName={book.title}
 *   disabled={books.isPending(book.id)}
 *   actions={[
 *     { kind: ERowActionKind.EDIT, label: "Modifier", onClick: () => edit(book) },
 *     { kind: ERowActionKind.DELETE, label: "Supprimer", onClick: () => void remove(book) },
 *   ]}
 * />
 * ```
 * @since 0.4.0
 */
export function RowActions({
  itemName,
  actions,
  disabled = false,
  formatLabel = defaultFormatLabel,
  sx,
}: IRowActionsProps): ReactElement {
  return (
    <Stack
      direction="row"
      spacing={0.5}
      sx={sx}
      role="group"
      aria-label={`Actions « ${itemName} »`}
    >
      {actions
        .filter((action) => action.hidden !== true)
        .map((action) => (
          <RowActionButton
            key={action.label}
            action={action}
            name={formatLabel(action.label, itemName)}
            disabled={disabled}
          />
        ))}
    </Stack>
  );
}
