import { interpolate } from "@etiennea20/adr-misc";
import { TitledSection } from "@etiennea20/adr-react/mui";
import { Button, Stack, Typography } from "@mui/material";
import { type ReactElement, useState } from "react";

import { EShapeCommandType, type ShapeCommand } from "../../command";
import { DeleteIcon, DuplicateIcon } from "../../mui-icons";
import { useExecuteSafely, NumberField } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import { useSelection, useShapeDocument, useShapeEditorStore } from "../../react";
import {
  deleteSelectionCommand,
  duplicateSelectionCommand,
  ESelectionKind,
  moveSelectionCommand,
  type Selection,
} from "../../selection";
import { type IVec2, vec2 } from "../../vector";

/**
 * Pièces ajoutées par une duplication, pour sélectionner les copies.
 *
 * @param command - Commande de duplication.
 * @returns La sélection des pièces copiées.
 */
function copiedParts(command: ShapeCommand): Selection {
  const commands = command.type === EShapeCommandType.BATCH ? command.commands : [command];
  return commands.flatMap((copy) =>
    copy.type === EShapeCommandType.ADD_PART
      ? [{ kind: ESelectionKind.PART, partId: copy.part.id } as const]
      : [],
  );
}

/**
 * Boutons d'action sur la sélection : déplacer du décalage saisi, dupliquer, supprimer.
 *
 * @param props - Décalage saisi.
 * @returns Les boutons.
 */
function SelectionActions({ delta }: { readonly delta: IVec2 }): ReactElement {
  const locale = useShapeUiLocale();
  const store = useShapeEditorStore();
  const { document } = useShapeDocument();
  const { selection, setSelection } = useSelection();
  const run = useExecuteSafely();
  const { actions } = locale.editor;
  const duplicate = (): void => {
    const command = duplicateSelectionCommand(document, selection, { createId: store.createId });
    if (command && run(command, { label: actions.duplicate })) setSelection(copiedParts(command));
  };
  return (
    <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
      <Button
        variant="outlined"
        size="small"
        onClick={() => {
          run(moveSelectionCommand(document, selection, delta), { label: actions.move });
        }}
      >
        {locale.selection.move}
      </Button>
      <Button variant="outlined" size="small" startIcon={<DuplicateIcon />} onClick={duplicate}>
        {locale.selection.duplicate}
      </Button>
      <Button
        variant="outlined"
        size="small"
        color="error"
        startIcon={<DeleteIcon />}
        onClick={() => {
          run(deleteSelectionCommand(document, selection), { label: actions.delete });
        }}
      >
        {locale.selection.remove}
      </Button>
    </Stack>
  );
}

/**
 * Panneau de la sélection courante : nombre d'éléments, déplacement d'une distance saisie
 * (X / Y dans l'unité d'affichage), duplication (les copies deviennent la sélection) et
 * suppression. Les éléments verrouillés sont ignorés, comme au canevas. Sans sélection, le
 * panneau l'explique. À placer sous un `ShapeEditorProvider`.
 *
 * @returns Le panneau.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * <ShapeEditorProvider document={document}>
 *   <ShapeCanvas />
 *   <SelectionInspector />
 * </ShapeEditorProvider>;
 * ```
 * @since 0.1.0
 */
export function SelectionInspector(): ReactElement {
  const locale = useShapeUiLocale();
  const { document } = useShapeDocument();
  const { selection } = useSelection();
  const [delta, setDelta] = useState(vec2(0, 0));
  const unit = document.displayUnit;
  return (
    <TitledSection size="small" title={locale.selection.title}>
      {selection.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {locale.selection.empty}
        </Typography>
      ) : (
        <Stack spacing={1.5}>
          <Typography variant="body2">
            {interpolate(locale.selection.count, { count: selection.length })}
          </Typography>
          <Stack direction="row" spacing={1}>
            <NumberField
              label={locale.selection.dx}
              value={delta.x}
              unit={unit}
              onCommit={(x) => {
                setDelta(vec2(x, delta.y));
              }}
            />
            <NumberField
              label={locale.selection.dy}
              value={delta.y}
              unit={unit}
              onCommit={(y) => {
                setDelta(vec2(delta.x, y));
              }}
            />
          </Stack>
          <SelectionActions delta={delta} />
        </Stack>
      )}
    </TitledSection>
  );
}
