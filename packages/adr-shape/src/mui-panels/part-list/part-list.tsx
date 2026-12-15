import { useConfirm } from "@etiennea20/adr-react/mui";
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
import {
  fillText,
  IconAction,
  PanelSection,
  TextCommitField,
  useExecuteSafely,
} from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import { useSelection, useShapeDocument } from "../../react";
import { ESelectionKind, isSelected } from "../../selection";

/** Props d'une ligne de la liste. */
interface IPartRowProps {
  readonly part: IPart;
  readonly index: number;
  readonly count: number;
  readonly onRemove: (part: IPart) => void;
}

/**
 * Ligne d'une pièce : nom, sélection, verrou, ordre et suppression.
 *
 * @param props - Pièce, rang et suppression confirmée.
 * @returns La ligne.
 */
function PartRow({ part, index, count, onRemove }: IPartRowProps): ReactElement {
  const locale = useShapeUiLocale().parts;
  const { selection, setSelection } = useSelection();
  const run = useExecuteSafely();
  const item = { kind: ESelectionKind.PART, partId: part.id } as const;
  const name = part.name;
  const move = (offset: number) => () => {
    run({ type: EShapeCommandType.MOVE_PART_IN_ORDER, partId: part.id, index: index + offset });
  };
  return (
    <ListItem disableGutters>
      <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", width: "100%" }}>
        <IconAction
          label={fillText(locale.select, { name })}
          icon={<SelectToolIcon fontSize="small" />}
          pressed={isSelected(selection, item)}
          disabled={part.locked}
          onClick={() => {
            setSelection([item]);
          }}
        />
        <TextCommitField
          label={locale.name}
          value={name}
          onCommit={(next) => {
            run({ type: EShapeCommandType.RENAME_PART, partId: part.id, name: next });
          }}
        />
        <IconAction
          label={fillText(part.locked ? locale.unlock : locale.lock, { name })}
          icon={part.locked ? <LockIcon fontSize="small" /> : <LockOpenIcon fontSize="small" />}
          pressed={part.locked}
          onClick={() => {
            run({ type: EShapeCommandType.SET_PART_LOCKED, partId: part.id, locked: !part.locked });
          }}
        />
        <IconAction
          label={fillText(locale.up, { name })}
          icon={<ArrowUpIcon fontSize="small" />}
          disabled={index === 0}
          onClick={move(-1)}
        />
        <IconAction
          label={fillText(locale.down, { name })}
          icon={<ArrowDownIcon fontSize="small" />}
          disabled={index === count - 1}
          onClick={move(1)}
        />
        <IconAction
          label={fillText(locale.remove, { name })}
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
 * supprimer après confirmation (ses cotes partent avec elle ; l'action s'annule). À placer sous
 * un `ShapeEditorProvider`.
 *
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
export function PartList(): ReactElement {
  const locale = useShapeUiLocale();
  const { document } = useShapeDocument();
  const run = useExecuteSafely();
  const { confirm, dialog } = useConfirm();
  const parts = document.parts;
  const remove = (part: IPart): void => {
    void confirm({
      title: fillText(locale.parts.confirmTitle, { name: part.name }),
      message: locale.parts.confirmMessage,
      confirmLabel: fillText(locale.parts.remove, { name: part.name }),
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
    <PanelSection title={locale.parts.title}>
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
      {dialog}
    </PanelSection>
  );
}
