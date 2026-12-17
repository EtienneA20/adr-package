import { interpolate } from "@etiennea20/adr-misc";
import { TooltipIconButton, TitledSection } from "@etiennea20/adr-react/mui";
import { List, ListItem, MenuItem, Stack, TextField, Typography } from "@mui/material";
import type { ReactElement } from "react";

import { EShapeCommandType } from "../../command";
import { type Dimension, EDimensionDrive } from "../../document";
import { DeleteIcon } from "../../mui-icons";
import { NumberField, useExecuteSafely, useGuardedAction } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import { useDimensions, useShapeDocument } from "../../react";

/**
 * Nom affiché d'une cote : son libellé, sinon son rang.
 *
 * @param dimension - Cote.
 * @param index - Rang dans le document.
 * @returns Le nom.
 */
function dimensionName(dimension: Dimension, index: number): string {
  return dimension.label ?? `#${String(index + 1)}`;
}

/**
 * Ligne d'une cote : valeur, mode de saisie et suppression.
 *
 * @param props - Cote et son rang.
 * @returns La ligne.
 */
function DimensionRow({
  dimension,
  index,
}: {
  readonly dimension: Dimension;
  readonly index: number;
}): ReactElement {
  const locale = useShapeUiLocale().dimensions;
  const { document } = useShapeDocument();
  const { valueOf, setValue, remove } = useDimensions();
  const guard = useGuardedAction();
  const run = useExecuteSafely();
  const name = dimensionName(dimension, index);
  return (
    <ListItem disableGutters>
      <Stack direction="row" spacing={1} sx={{ alignItems: "center", width: "100%" }}>
        <NumberField
          label={name}
          value={valueOf(dimension.id)}
          unit={document.displayUnit}
          min={0}
          disabled={dimension.drive === EDimensionDrive.NONE}
          onCommit={(value) => {
            guard(() => {
              setValue(dimension.id, value);
            });
          }}
        />
        <TextField
          select
          size="small"
          label={locale.drive}
          value={dimension.drive}
          sx={{ minWidth: 140 }}
          onChange={(event) => {
            const drive = event.target.value as EDimensionDrive;
            run({ type: EShapeCommandType.SET_DIMENSION, dimension: { ...dimension, drive } });
          }}
        >
          {Object.values(EDimensionDrive).map((drive) => (
            <MenuItem key={drive} value={drive}>
              {locale.drives[drive]}
            </MenuItem>
          ))}
        </TextField>
        <TooltipIconButton
          label={interpolate(locale.remove, { name })}
          icon={<DeleteIcon fontSize="small" />}
          color="error"
          onClick={() => {
            guard(() => {
              remove(dimension.id);
            });
          }}
        />
      </Stack>
    </ListItem>
  );
}

/**
 * Panneau des cotes du document : pour chacune, sa valeur (saisissable si la cote est
 * pilotante : la géométrie suit, en une commande annulable), son mode de saisie (lecture seule,
 * mise à l'échelle, déplacement) et sa suppression. Une valeur impossible est refusée et
 * annoncée. À placer sous un `ShapeEditorProvider` ; les cotes se créent au canevas avec l'outil
 * « Cote » ou par `useDimensions().add`.
 *
 * @returns Le panneau.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * <ShapeEditorProvider document={document}>
 *   <ShapeCanvas />
 *   <DimensionPanel />
 * </ShapeEditorProvider>;
 * ```
 * @since 0.1.0
 */
export function DimensionPanel(): ReactElement {
  const locale = useShapeUiLocale();
  const { dimensions } = useDimensions();
  return (
    <TitledSection size="small" title={locale.dimensions.title}>
      {dimensions.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {locale.dimensions.empty}
        </Typography>
      ) : (
        <List disablePadding>
          {dimensions.map((dimension, index) => (
            <DimensionRow key={dimension.id} dimension={dimension} index={index} />
          ))}
        </List>
      )}
    </TitledSection>
  );
}
