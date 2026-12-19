import { interpolate } from "@etiennea20/adr-misc";
import { Button, MenuItem, Stack, TextField, Typography } from "@mui/material";
import type { ReactElement } from "react";

import { EShapeCommandType } from "../../command";
import type { IPart } from "../../document";
import { EMaterialFinish, type IMaterial } from "../../material";
import { DuplicateIcon } from "../../mui-icons";
import { NumberField, useExecuteSafely } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import { useShapeDocument } from "../../react";
import { duplicateCommand, type MaterialTarget, partsUsing } from "../appearance-update";

/** Couleur proposée pour une teinte encore absente. */
const NEUTRAL_TINT = "#ffffff";

/**
 * Propriétés de {@link MaterialSettings}.
 *
 * @internal
 */
export interface IMaterialSettingsProps {
  /** Pièce éditée. */
  readonly part: IPart;
  /** Cible du matériau dans la pièce. */
  readonly target: MaterialTarget;
  /** Matériau, présent dans le document. */
  readonly material: IMaterial;
}

/**
 * Couleur `#rrggbb` attendue par un champ couleur (`#rgb` développé).
 *
 * @param color - Couleur hexadécimale.
 * @returns La couleur à six chiffres.
 * @internal
 */
export function longHex(color: string): string {
  return color.replace(/^#(\w)(\w)(\w)$/, "#$1$1$2$2$3$3");
}

/**
 * Champs de la teinte : couleur et intensité.
 *
 * @param props - Matériau, lecture seule, enregistrement.
 * @returns Les champs.
 */
function TintFields(props: {
  readonly material: IMaterial;
  readonly disabled: boolean;
  readonly onSave: (material: IMaterial) => void;
}): ReactElement {
  const locale = useShapeUiLocale().material;
  const { material, disabled, onSave } = props;
  const tint = material.tint ?? { color: NEUTRAL_TINT, intensity: 0 };
  return (
    <Stack direction="row" spacing={1}>
      <TextField
        size="small"
        type="color"
        label={locale.tint}
        value={longHex(tint.color)}
        disabled={disabled}
        sx={{ width: "6rem", flexShrink: 0 }}
        onChange={(event) => {
          onSave({ ...material, tint: { ...tint, color: event.target.value } });
        }}
      />
      <NumberField
        label={locale.tintIntensity}
        value={tint.intensity}
        decimals={2}
        min={0}
        max={1}
        disabled={disabled}
        onCommit={(intensity) => {
          onSave({ ...material, tint: { ...tint, intensity } });
        }}
      />
    </Stack>
  );
}

/**
 * Réglages d'un matériau du document : teinte (couleur, intensité) et finition, qui changent
 * toutes les pièces qui l'utilisent (avertissement si elles sont plusieurs), et duplication en
 * une copie propre à la pièce. Chaque modification est une commande annulable.
 *
 * @param props - Voir {@link IMaterialSettingsProps}.
 * @returns Les réglages.
 * @internal
 */
export function MaterialSettings({ part, target, material }: IMaterialSettingsProps): ReactElement {
  const locale = useShapeUiLocale().material;
  const { document } = useShapeDocument();
  const run = useExecuteSafely();
  const users = partsUsing(document, material.id);
  const save = (next: IMaterial): void => {
    run({ type: EShapeCommandType.SET_MATERIAL, material: next });
  };
  return (
    <Stack spacing={1.5}>
      <TintFields material={material} disabled={part.locked} onSave={save} />
      <TextField
        select
        size="small"
        label={locale.finish}
        value={material.finish}
        disabled={part.locked}
        onChange={(event) => {
          save({ ...material, finish: event.target.value as EMaterialFinish });
        }}
      >
        {Object.values(EMaterialFinish).map((finish) => (
          <MenuItem key={finish} value={finish}>
            {locale.finishes[finish]}
          </MenuItem>
        ))}
      </TextField>
      {users > 1 && (
        <>
          <Typography variant="body2" color="text.secondary">
            {interpolate(locale.shared, { count: String(users) })}
          </Typography>
          <Button
            size="small"
            variant="outlined"
            startIcon={<DuplicateIcon />}
            disabled={part.locked}
            onClick={() => {
              const name = interpolate(locale.copyName, { name: material.name });
              run(duplicateCommand(document, part, target, { material, name }));
            }}
          >
            {locale.duplicate}
          </Button>
        </>
      )}
    </Stack>
  );
}
