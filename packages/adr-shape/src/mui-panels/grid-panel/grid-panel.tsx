import { FormControlLabel, MenuItem, Stack, Switch, TextField } from "@mui/material";
import type { ReactElement } from "react";

import { EShapeCommandType } from "../../command";
import { NumberField, useExecuteSafely, PanelSection } from "../../mui-shared";
import { type IShapePanelProps, useShapeUiLocale } from "../../mui-theme";
import { useShapeDocument, useSnapping } from "../../react";
import { degreesToRadians, ELengthUnit, radiansToDegrees } from "../../units";
import { GuideFields } from "../guide-fields";

/** Pas d'angle de l'aimantation quand il n'est pas réglé (π / 12, celui de `/snap`). */
const DEFAULT_ANGLE_STEP = Math.PI / 12;

/**
 * Grille du document (pas, subdivisions) et unité d'affichage : modifications annulables.
 *
 * @returns Les champs.
 */
function DocumentGridFields(): ReactElement {
  const locale = useShapeUiLocale().grid;
  const { document } = useShapeDocument();
  const run = useExecuteSafely();
  const { grid } = document;
  const unit = document.displayUnit;
  return (
    <>
      <Stack direction="row" spacing={1}>
        <NumberField
          label={locale.spacing}
          value={grid.spacing}
          unit={unit}
          min={0.01}
          onCommit={(spacing) => {
            run({ type: EShapeCommandType.SET_GRID, grid: { ...grid, spacing } });
          }}
        />
        <NumberField
          label={locale.subdivisions}
          value={grid.subdivisions}
          decimals={0}
          min={1}
          onCommit={(subdivisions) => {
            const count = Math.round(subdivisions);
            run({ type: EShapeCommandType.SET_GRID, grid: { ...grid, subdivisions: count } });
          }}
        />
      </Stack>
      <TextField
        select
        size="small"
        label={locale.unit}
        value={unit}
        onChange={(event) => {
          const next = event.target.value as ELengthUnit;
          run({ type: EShapeCommandType.SET_DISPLAY_UNIT, unit: next });
        }}
      >
        {Object.values(ELengthUnit).map((option) => (
          <MenuItem key={option} value={option}>
            {locale.units[option]}
          </MenuItem>
        ))}
      </TextField>
    </>
  );
}

/**
 * Réglages de l'aimantation (état de l'éditeur, hors document et hors historique).
 *
 * @returns Les champs.
 */
function SnapFields(): ReactElement {
  const locale = useShapeUiLocale().grid;
  const { settings, setSettings } = useSnapping();
  return (
    <>
      <FormControlLabel
        label={locale.snapping}
        control={
          <Switch
            checked={settings.enabled}
            onChange={(_event, enabled) => {
              setSettings({ enabled });
            }}
          />
        }
      />
      <Stack direction="row" spacing={1}>
        <NumberField
          label={locale.radius}
          value={settings.radius}
          decimals={0}
          min={1}
          disabled={!settings.enabled}
          onCommit={(radius) => {
            setSettings({ radius });
          }}
        />
        <NumberField
          label={locale.angleStep}
          value={radiansToDegrees(settings.angleStep ?? DEFAULT_ANGLE_STEP)}
          decimals={1}
          min={0.1}
          max={180}
          disabled={!settings.enabled}
          onCommit={(degrees) => {
            setSettings({ angleStep: degreesToRadians(degrees) });
          }}
        />
      </Stack>
    </>
  );
}

/**
 * Panneau de la grille et de l'aimantation : pas de la grille et subdivisions (dans le
 * document, donc annulables), unité d'affichage du document, aimantation active, rayon
 * d'attraction (pixels à l'écran) et pas d'angle (degrés), repères tirés des règles. À placer sous un
 * `ShapeEditorProvider`.
 *
 * @param props - Voir {@link IShapePanelProps}.
 * @returns Le panneau.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * <ShapeEditorProvider document={document}>
 *   <ShapeCanvas />
 *   <GridPanel />
 * </ShapeEditorProvider>;
 * ```
 * @since 0.1.0
 */
export function GridPanel({ sx }: IShapePanelProps): ReactElement {
  const locale = useShapeUiLocale();
  return (
    <PanelSection title={locale.grid.title} sx={sx}>
      <Stack spacing={1.5}>
        <DocumentGridFields />
        <SnapFields />
        <GuideFields />
      </Stack>
    </PanelSection>
  );
}
