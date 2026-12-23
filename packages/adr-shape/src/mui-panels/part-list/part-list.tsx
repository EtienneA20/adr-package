import { interpolate } from "@etiennea20/adr-misc";
import { useConfirm, TooltipIconButton, TextCommitField } from "@etiennea20/adr-react/mui";
import { List, ListItem, Stack, Typography } from "@mui/material";
import type { ReactElement } from "react";

import { EShapeCommandType } from "../../command";
import type { IPart } from "../../document";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  DeleteIcon,
  LockIcon,
  LockOpenIcon,
  SelectToolIcon,
} from "../../mui-icons";
import { useExecuteSafely, PanelSection } from "../../mui-shared";
import { type IShapePanelProps, useShapeUiLocale } from "../../mui-theme";
import { useSelection, useShapeDocument } from "../../react";
import { ESelectionKind, isSelected } from "../../selection";
import { AddPartMenu } from "../add-part-menu";

/** Props d'une ligne de la liste. */
interface IPartRowProps {
  readonly part: IPart;
  readonly index: number;
  readonly count: number;
  readonly onRemove: (part: IPart) => void;
}

/**
 * Boutons qui montent ou descendent une pièce dans l'ordre de dessin.
 *
 * @param props - Pièce, rang et nombre de pièces.
 * @returns Les deux boutons.
 */
function OrderButtons({ part, index, count }: Omit<IPartRowProps, "onRemove">): ReactElement {
  const locale = useShapeUiLocale().parts;
  const run = useExecuteSafely();
  const { name } = part;
  const move = (offset: number) => () => {
    run({ type: EShapeCommandType.MOVE_PART_IN_ORDER, partId: part.id, index: index + offset });
  };
  return (
    <Stack direction="row">
      <TooltipIconButton
        label={interpolate(locale.up, { name })}
        icon={<ArrowUpIcon fontSize="small" />}
        disabled={index === 0}
        onClick={move(-1)}
      />
      <TooltipIconButton
        label={interpolate(locale.down, { name })}
        icon={<ArrowDownIcon fontSize="small" />}
        disabled={index === count - 1}
        onClick={move(1)}
      />
    </Stack>
  );
}

/**
 * Ligne d'une pièce : nom, sélection (Maj, Ctrl ou Cmd + clic : ajoutée ou retirée), verrou,
 * ordre et suppression.
 *
 * @param props - Pièce, rang et suppression confirmée.
 * @returns La ligne.
 */
function PartRow({ part, index, count, onRemove }: IPartRowProps): ReactElement {
  const locale = useShapeUiLocale().parts;
  const { selection, select } = useSelection();
  const run = useExecuteSafely();
  const item = { kind: ESelectionKind.PART, partId: part.id } as const;
  const name = part.name;
  const rename = (next: string): void => {
    run({ type: EShapeCommandType.RENAME_PART, partId: part.id, name: next });
  };
  return (
    <ListItem disableGutters>
      <Stack
        direction="row"
        sx={{ alignItems: "center", width: "100%", flexWrap: "wrap", gap: 0.5 }}
      >
        <TooltipIconButton
          label={interpolate(locale.select, { name })}
          icon={<SelectToolIcon fontSize="small" />}
          pressed={isSelected(selection, item)}
          disabled={part.locked}
          onClick={(event) => {
            select(item, { additive: event.shiftKey || event.ctrlKey || event.metaKey });
          }}
        />
        <TextCommitField
          size="small"
          label={locale.name}
          value={name}
          onCommit={rename}
          sx={{ flex: "1 1 110px" }}
        />
        <TooltipIconButton
          label={interpolate(part.locked ? locale.unlock : locale.lock, { name })}
          icon={part.locked ? <LockIcon fontSize="small" /> : <LockOpenIcon fontSize="small" />}
          pressed={part.locked}
          onClick={() => {
            run({ type: EShapeCommandType.SET_PART_LOCKED, partId: part.id, locked: !part.locked });
          }}
        />
        <OrderButtons part={part} index={index} count={count} />
        <TooltipIconButton
          label={interpolate(locale.remove, { name })}
          icon={<DeleteIcon fontSize="small" />}
          color="error"
          onClick={() => {
            onRemove(part);
          }}
        />
      </Stack>
    </ListItem>
  );
}

/**
 * Panneau des pièces du document, dans l'ordre de dessin : renommer, sélectionner, verrouiller
 * (une pièce verrouillée ne se sélectionne ni ne se modifie au canevas), monter / descendre, et
 * supprimer après confirmation (ses cotes partent avec elle ; l'action s'annule). Un menu ajoute
 * une pièce simple (rectangle, cercle, polygone). À placer sous un `ShapeEditorProvider`.
 *
 * @param props - Voir {@link IShapePanelProps}.
 * @returns Le panneau.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * <ShapeEditorProvider document={document}>
 *   <ShapeCanvas />
 *   <PartList />
 * </ShapeEditorProvider>;
 * ```
 * @since 0.1.0
 */
export function PartList({ sx }: IShapePanelProps): ReactElement {
  const locale = useShapeUiLocale();
  const { document } = useShapeDocument();
  const run = useExecuteSafely();
  const { confirm, dialog } = useConfirm();
  const parts = document.parts;
  const remove = (part: IPart): void => {
    void confirm({
      title: interpolate(locale.parts.confirmTitle, { name: part.name }),
      message: locale.parts.confirmMessage,
      confirmLabel: interpolate(locale.parts.remove, { name: part.name }),
      cancelLabel: locale.common.cancel,
      destructive: true,
      action: () => {
        run(
          { type: EShapeCommandType.REMOVE_PART, partId: part.id },
          { label: locale.editor.actions.delete },
        );
      },
    });
  };
  return (
    <PanelSection title={locale.parts.title} sx={sx}>
      {parts.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {locale.parts.empty}
        </Typography>
      ) : (
        <List disablePadding>
          {parts.map((part, index) => (
            <PartRow
              key={part.id}
              part={part}
              index={index}
              count={parts.length}
              onRemove={remove}
            />
          ))}
        </List>
      )}
      <AddPartMenu />
      {dialog}
    </PanelSection>
  );
}
