import { Button, MenuItem, Stack, TextField, Typography } from "@mui/material";
import { type ReactElement, useId, useState } from "react";

import type { IPart } from "../../document";
import { pathBounds } from "../../measure";
import { NumberField, RefusalText, useGuardedAction } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import { useShapeEditorStore } from "../../react";
import { EHoleRepeatKind, type HoleRepeat, repeatHoleCommand } from "../../selection";
import type { ELengthUnit } from "../../units";

/**
 * Props de {@link HoleFields}.
 *
 * @internal
 */
export interface IHoleFieldsProps {
  /** Pièce percée. */
  readonly part: IPart;
  /** Ancre du trou à répéter. */
  readonly anchorId: string;
  /** Unité d'affichage. */
  readonly unit: ELengthUnit;
}

/** Valeurs saisies, pour les deux dispositions. */
interface IHoleDraft {
  readonly kind: EHoleRepeatKind;
  readonly columns: number;
  readonly rows: number;
  readonly stepX: number;
  readonly stepY: number;
  readonly count: number;
  readonly centerX: number;
  readonly centerY: number;
}

/**
 * Valeurs proposées au départ : quatre trous, autour du centre de la pièce.
 *
 * @param part - Pièce.
 * @returns Les valeurs.
 */
function initialDraft(part: IPart): IHoleDraft {
  const { minX, maxX, minY, maxY } = pathBounds(part.contour.outer);
  return {
    kind: EHoleRepeatKind.GRID,
    columns: 4,
    rows: 1,
    stepX: 10,
    stepY: 10,
    count: 4,
    centerX: (minX + maxX) / 2,
    centerY: (minY + maxY) / 2,
  };
}

/**
 * Disposition décrite par les valeurs saisies.
 *
 * @param draft - Valeurs.
 * @returns La disposition.
 */
function repeatOf(draft: IHoleDraft): HoleRepeat {
  const { kind, columns, rows, stepX, stepY, count, centerX, centerY } = draft;
  return kind === EHoleRepeatKind.GRID
    ? { kind, columns, rows, stepX, stepY }
    : { kind, count, center: { x: centerX, y: centerY } };
}

/** Champ numérique d'une disposition. */
type NumericKey = Exclude<keyof IHoleDraft, "kind">;

/** Champs de chaque disposition, par ligne. */
const FIELDS: Readonly<Record<EHoleRepeatKind, readonly (readonly NumericKey[])[]>> = {
  [EHoleRepeatKind.GRID]: [
    ["columns", "rows"],
    ["stepX", "stepY"],
  ],
  [EHoleRepeatKind.CIRCLE]: [["count"], ["centerX", "centerY"]],
};

/** Champs qui comptent des trous, sans unité. */
const COUNTS: readonly NumericKey[] = ["columns", "rows", "count"];

/**
 * Choix de la disposition.
 *
 * @param props - Disposition, verrou et changement.
 * @returns Le menu.
 */
function KindField({
  kind,
  disabled,
  onChange,
}: {
  readonly kind: EHoleRepeatKind;
  readonly disabled: boolean;
  readonly onChange: (kind: EHoleRepeatKind) => void;
}): ReactElement {
  const locale = useShapeUiLocale().holes;
  return (
    <TextField
      select
      size="small"
      label={locale.kind}
      value={kind}
      disabled={disabled}
      onChange={(event) => {
        onChange(event.target.value as EHoleRepeatKind);
      }}
    >
      {Object.values(EHoleRepeatKind).map((each) => (
        <MenuItem key={each} value={each}>
          {locale.kinds[each]}
        </MenuItem>
      ))}
    </TextField>
  );
}

/**
 * Série de trous : répète le trou de l'ancre inspectée en lignes et colonnes, ou autour d'un
 * centre.
 *
 * @param props - Pièce, ancre et unité.
 * @returns Les champs.
 * @internal
 */
export function HoleFields({ part, anchorId, unit }: IHoleFieldsProps): ReactElement {
  const locale = useShapeUiLocale().holes;
  const store = useShapeEditorStore();
  const guard = useGuardedAction();
  const id = useId();
  const [draft, setDraft] = useState(() => initialDraft(part));
  const [message, setMessage] = useState<string>();
  const apply = (): void => {
    setMessage(undefined);
    guard(() => {
      const { document } = store.getState().editor;
      const hole = { partId: part.id, anchorId };
      const { createId } = store;
      const command = repeatHoleCommand(document, hole, repeatOf(draft), { createId });
      store.execute(command, { label: locale.apply });
      store.announce(locale.apply);
    }, setMessage);
  };
  return (
    <Stack role="group" aria-labelledby={id} spacing={1}>
      <Typography id={id} variant="caption" color="text.secondary">
        {locale.title}
      </Typography>
      <KindField
        kind={draft.kind}
        disabled={part.locked}
        onChange={(kind) => {
          setDraft({ ...draft, kind });
        }}
      />
      {FIELDS[draft.kind].map((row) => (
        <Stack key={row.join()} direction="row" spacing={1}>
          {row.map((key) => (
            <NumberField
              key={key}
              label={locale[key]}
              value={draft[key]}
              disabled={part.locked}
              {...(COUNTS.includes(key) ? { decimals: 0, min: 1, max: 1000 } : { unit })}
              onCommit={(value) => {
                setDraft({ ...draft, [key]: value });
              }}
            />
          ))}
        </Stack>
      ))}
      <Button variant="outlined" disabled={part.locked} onClick={apply}>
        {locale.apply}
      </Button>
      <RefusalText message={message} />
    </Stack>
  );
}
