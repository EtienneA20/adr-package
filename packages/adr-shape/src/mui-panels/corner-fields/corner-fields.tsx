import { Button, Stack, Typography } from "@mui/material";
import { type ReactElement, useId, useState } from "react";

import { EShapeCommandType } from "../../command";
import type { IAnchorRef } from "../../document";
import { NumberField, RefusalText, useGuardedAction } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import { useShapeEditorStore } from "../../react";
import type { ELengthUnit } from "../../units";

/** Dimension proposée au départ (mm). */
const DEFAULT_SIZE = 3;

/**
 * Props de {@link CornerFields}.
 *
 * @internal
 */
export interface ICornerFieldsProps extends IAnchorRef {
  /** Unité d'affichage. */
  readonly unit: ELengthUnit;
  /** Ancre ou pièce verrouillée. */
  readonly disabled: boolean;
}

/**
 * Congé ou chanfrein du coin inspecté : une dimension, deux boutons. Un refus (rayon trop grand,
 * ancre qui n'est pas un coin) s'affiche dessous.
 *
 * @param props - Ancre, unité et verrou.
 * @returns Les champs.
 * @internal
 */
export function CornerFields({
  partId,
  anchorId,
  unit,
  disabled,
}: ICornerFieldsProps): ReactElement {
  const locale = useShapeUiLocale().anchor;
  const store = useShapeEditorStore();
  const guard = useGuardedAction();
  const id = useId();
  const [size, setSize] = useState(DEFAULT_SIZE);
  const [message, setMessage] = useState<string>();
  const ref = { partId, anchorId };
  const run = (label: string, isFillet: boolean) => () => {
    setMessage(undefined);
    guard(() => {
      store.execute(
        isFillet
          ? { type: EShapeCommandType.FILLET_CORNER, ...ref, radius: size }
          : { type: EShapeCommandType.CHAMFER_CORNER, ...ref, distance: size },
        { label },
      );
      store.announce(label);
    }, setMessage);
  };
  return (
    <Stack role="group" aria-labelledby={id} spacing={1}>
      <Typography id={id} variant="caption" color="text.secondary">
        {locale.corner}
      </Typography>
      <NumberField
        label={locale.cornerSize}
        value={size}
        unit={unit}
        min={0.01}
        disabled={disabled}
        onCommit={setSize}
      />
      <Stack direction="row" spacing={1}>
        <Button variant="outlined" disabled={disabled} onClick={run(locale.fillet, true)}>
          {locale.fillet}
        </Button>
        <Button variant="outlined" disabled={disabled} onClick={run(locale.chamfer, false)}>
          {locale.chamfer}
        </Button>
      </Stack>
      <RefusalText message={message} />
    </Stack>
  );
}
