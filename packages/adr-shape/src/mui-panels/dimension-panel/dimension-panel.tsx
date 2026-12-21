import { interpolate } from "@etiennea20/adr-misc";
import { TooltipIconButton } from "@etiennea20/adr-react/mui";
import { Box, List, ListItem, MenuItem, Stack, TextField, Typography } from "@mui/material";
import { type ReactElement, useState } from "react";

import { EShapeCommandType } from "../../command";
import { type Dimension, EDimensionDrive } from "../../document";
import { DeleteIcon } from "../../mui-icons";
import {
  NumberField,
  RefusalText,
  useExecuteSafely,
  useGuardedAction,
  PanelSection,
} from "../../mui-shared";
import { type IShapePanelProps, useShapeUiLocale } from "../../mui-theme";
import { useDimensions, useShapeDocument, useShapeEditorStore } from "../../react";

/**
 * Nom affiché d'une cote : son libellé, sinon son rang.
 *
 * @param dimension - Cote.
 * @param index - Rang dans le document.
 * @param template - Nom d'une cote sans libellé.
 * @returns Le nom.
 */
function dimensionName(dimension: Dimension, index: number, template: string): string {
  return dimension.label ?? interpolate(template, { index: index + 1 });
}

/** Props d'une ligne : la cote et son rang. */
interface IDimensionRowProps {
  readonly dimension: Dimension;
  readonly index: number;
}

/**
 * Choix du mode de saisie d'une cote.
 *
 * @param props - Cote.
 * @returns Le menu.
 */
function DriveField({ dimension }: Pick<IDimensionRowProps, "dimension">): ReactElement {
  const locale = useShapeUiLocale().dimensions;
  const run = useExecuteSafely();
  return (
    <TextField
      select
      size="small"
      label={locale.drive}
      value={dimension.drive}
      sx={{ flex: "1 1 100px", minWidth: 0 }}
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
  );
}

/**
 * Ligne d'une cote : valeur, mode de saisie et suppression.
 *
 * @param props - Cote et son rang.
 * @returns La ligne.
 */
function DimensionRow({ dimension, index }: IDimensionRowProps): ReactElement {
  const locale = useShapeUiLocale().dimensions;
  const { document } = useShapeDocument();
  const { valueOf, setValue, remove } = useDimensions();
  const guard = useGuardedAction();
  const store = useShapeEditorStore();
  const [message, setMessage] = useState<string>();
  const name = dimensionName(dimension, index, locale.defaultName);
  const commit = (value: number): void => {
    setMessage(undefined);
    if (value > 0) {
      guard(() => {
        setValue(dimension.id, value);
      }, setMessage);
      return;
    }
    store.announce(locale.positive);
    setMessage(locale.positive);
  };
  return (
    <ListItem disableGutters sx={{ display: "block" }}>
      <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
        <Box sx={{ flex: "1 1 112px", minWidth: 0 }}>
          <NumberField
            label={name}
            value={valueOf(dimension.id)}
            unit={document.displayUnit}
            disabled={dimension.drive === EDimensionDrive.NONE}
            onCommit={commit}
          />
        </Box>
        <DriveField dimension={dimension} />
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
      <RefusalText message={message} />
    </ListItem>
  );
}

/**
 * Panneau des cotes du document : pour chacune, sa valeur (saisissable si la cote est
 * pilotante : la géométrie suit, en une commande annulable), son mode de saisie (lecture seule,
 * mise à l'échelle, déplacement) et sa suppression. Une valeur impossible est refusée : la
 * raison s'affiche sous le champ et est annoncée. À placer sous un `ShapeEditorProvider` ;
 * les cotes se créent au canevas avec l'outil « Cote » ou par `useDimensions().add`.
 *
 * @param props - Voir {@link IShapePanelProps}.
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
export function DimensionPanel({ sx }: IShapePanelProps): ReactElement {
  const locale = useShapeUiLocale();
  const { dimensions } = useDimensions();
  return (
    <PanelSection title={locale.dimensions.title} sx={sx}>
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
    </PanelSection>
  );
}
