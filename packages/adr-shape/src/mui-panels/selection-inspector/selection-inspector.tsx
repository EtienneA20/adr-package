import { interpolate } from "@etiennea20/adr-misc";
import { Button, Stack, Typography } from "@mui/material";
import { type ReactElement, useState } from "react";

import { CopyIcon, CutIcon, DeleteIcon, DuplicateIcon, PasteIcon } from "../../mui-icons";
import { useExecuteSafely, NumberField, PanelSection } from "../../mui-shared";
import { type IShapePanelProps, useShapeUiLocale } from "../../mui-theme";
import { useSelection, useShapeDocument } from "../../react";
import { deleteSelectionCommand, ESelectionKind, moveSelectionCommand } from "../../selection";
import { type IVec2, vec2 } from "../../vector";

/**
 * Boutons d'action sur la sélection : déplacer du décalage saisi, dupliquer, copier, couper,
 * coller, supprimer.
 *
 * @param props - Décalage saisi.
 * @returns Les boutons.
 */
function SelectionActions({ delta }: { readonly delta: IVec2 }): ReactElement {
  const locale = useShapeUiLocale();
  const { document } = useShapeDocument();
  const { selection, copy, cut, paste, canPaste, duplicate } = useSelection();
  const run = useExecuteSafely();
  const { actions } = locale.editor;
  const hasPart = selection.some(({ kind }) => kind === ESelectionKind.PART);
  const clipboard = [
    { label: locale.selection.copy, icon: <CopyIcon />, onClick: copy, disabled: !hasPart },
    { label: locale.selection.cut, icon: <CutIcon />, onClick: cut, disabled: !hasPart },
    { label: locale.selection.paste, icon: <PasteIcon />, onClick: paste, disabled: !canPaste },
  ];
  return (
    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
      <Button
        variant="outlined"
        size="small"
        onClick={() => {
          run(moveSelectionCommand(document, selection, delta), { label: actions.move });
        }}
      >
        {locale.selection.move}
      </Button>
      <Button
        variant="outlined"
        size="small"
        startIcon={<DuplicateIcon />}
        disabled={!hasPart}
        onClick={duplicate}
      >
        {locale.selection.duplicate}
      </Button>
      {clipboard.map(({ label, icon, onClick, disabled }) => (
        <Button
          key={label}
          variant="outlined"
          size="small"
          startIcon={icon}
          disabled={disabled}
          onClick={onClick}
        >
          {label}
        </Button>
      ))}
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
 * (X / Y dans l'unité d'affichage), duplication (les copies deviennent la sélection),
 * presse-papiers et suppression. Les éléments verrouillés sont ignorés, comme au canevas. Sans sélection, le
 * panneau l'explique. À placer sous un `ShapeEditorProvider`.
 *
 * @param props - Voir {@link IShapePanelProps}.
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
export function SelectionInspector({ sx }: IShapePanelProps): ReactElement {
  const locale = useShapeUiLocale();
  const { document } = useShapeDocument();
  const { selection } = useSelection();
  const [delta, setDelta] = useState(vec2(0, 0));
  const unit = document.displayUnit;
  return (
    <PanelSection title={locale.selection.title} sx={sx}>
      {selection.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {locale.selection.empty}
        </Typography>
      ) : (
        <Stack spacing={1.5}>
          <Typography variant="body2">
            {selection.length === 1
              ? locale.selection.countOne
              : interpolate(locale.selection.count, { count: selection.length })}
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
    </PanelSection>
  );
}
