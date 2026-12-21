import { MenuItem, Stack, TextField, Typography } from "@mui/material";
import type { ReactElement } from "react";

import { EShapeCommandType } from "../../command";
import type { IPart } from "../../document";
import { useExecuteSafely, useGuardedAction, PanelSection } from "../../mui-shared";
import { type IShapePanelProps, useShapeUiLocale } from "../../mui-theme";
import { useSelection, useShapeDocument } from "../../react";
import type { Selection } from "../../selection";
import { EVolumeKind, type PartVolume } from "../../volume";
import { ExtrusionFields } from "../extrusion-fields";
import { LoftFields } from "../loft-fields";
import { defaultExtrusion, defaultLoft } from "../volume-defaults";

/** Choix de la nature du volume : aucun, plaque ou loft. */
type VolumeChoice = "none" | EVolumeKind;

/**
 * Pièce dont le volume s'édite : celle du premier élément sélectionné.
 *
 * @param parts - Pièces du document.
 * @param selection - Sélection courante.
 * @returns La pièce, ou `undefined` si rien n'est sélectionné.
 */
function selectedPart(parts: readonly IPart[], selection: Selection): IPart | undefined {
  const [item] = selection;
  return item && parts.find(({ id }) => id === item.partId);
}

/**
 * Champs du volume d'une pièce : nature, puis ceux de la plaque ou du loft.
 *
 * @param props - Pièce éditée.
 * @returns Les champs.
 */
function PartVolumeFields({ part }: { readonly part: IPart }): ReactElement {
  const locale = useShapeUiLocale().volume;
  const { document } = useShapeDocument();
  const run = useExecuteSafely();
  const guard = useGuardedAction();
  const { volume, locked } = part;
  const unit = document.displayUnit;
  const commit = (next: PartVolume | undefined): void => {
    run({
      type: EShapeCommandType.SET_PART_VOLUME,
      partId: part.id,
      ...(next ? { volume: next } : {}),
    });
  };
  const choose = (choice: VolumeChoice): void => {
    if (choice === "none") commit(undefined);
    else
      guard(() => {
        commit(choice === EVolumeKind.EXTRUSION ? defaultExtrusion() : defaultLoft(part));
      });
  };
  return (
    <Stack spacing={1.5}>
      <TextField
        select
        size="small"
        label={locale.kind}
        value={volume?.kind ?? "none"}
        disabled={locked}
        onChange={(event) => {
          choose(event.target.value as VolumeChoice);
        }}
      >
        <MenuItem value="none">{locale.kinds.none}</MenuItem>
        <MenuItem value={EVolumeKind.EXTRUSION}>{locale.kinds.extrusion}</MenuItem>
        <MenuItem value={EVolumeKind.LOFT}>{locale.kinds.loft}</MenuItem>
      </TextField>
      {volume?.kind === EVolumeKind.EXTRUSION && (
        <ExtrusionFields
          part={part}
          volume={volume}
          unit={unit}
          disabled={locked}
          onChange={commit}
        />
      )}
      {volume?.kind === EVolumeKind.LOFT && (
        <LoftFields volume={volume} unit={unit} disabled={locked} onChange={commit} />
      )}
    </Stack>
  );
}

/**
 * Panneau du volume de la pièce sélectionnée : aucun (la pièce reste plane, le maillage lui
 * donne le volume par défaut), plaque (épaisseur, décalage, profils de bord par plages avec
 * aperçu) ou loft (axe, interpolation, sections). Chaque modification est une commande
 * `SET_PART_VOLUME` annulable ; une saisie impossible est refusée et annoncée. Les champs
 * d'une pièce verrouillée sont en lecture seule. À placer sous un `ShapeEditorProvider`.
 *
 * @param props - Voir {@link IShapePanelProps}.
 * @returns Le panneau.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * <ShapeEditorProvider document={document}>
 *   <ShapeCanvas />
 *   <VolumePanel />
 * </ShapeEditorProvider>;
 * ```
 * @since 0.1.0
 */
export function VolumePanel({ sx }: IShapePanelProps): ReactElement {
  const locale = useShapeUiLocale().volume;
  const { document } = useShapeDocument();
  const { selection } = useSelection();
  const part = selectedPart(document.parts, selection);
  return (
    <PanelSection title={locale.title} sx={sx}>
      {part ? (
        <PartVolumeFields key={part.id} part={part} />
      ) : (
        <Typography variant="body2" color="text.secondary">
          {locale.empty}
        </Typography>
      )}
    </PanelSection>
  );
}
