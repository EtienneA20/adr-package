import { interpolate } from "@etiennea20/adr-misc";
import { TextCommitField } from "@etiennea20/adr-react/mui";
import { MenuItem, Stack, TextField } from "@mui/material";
import type { ReactElement } from "react";

import { NumberField, useGuardedAction } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import type { ILineSegment } from "../../transform";
import type { ELengthUnit } from "../../units";
import { vec2 } from "../../vector";
import { createLoft, ESectionInterpolation, type ILoftVolume } from "../../volume";
import { parseSections, sectionsToText } from "../sections-text";

/**
 * Props de {@link LoftFields}.
 *
 * @internal
 */
export interface ILoftFieldsProps {
  /** Loft édité. */
  readonly volume: ILoftVolume;
  /** Unité d'affichage des longueurs. */
  readonly unit: ELengthUnit;
  /** Champs en lecture seule. */
  readonly disabled: boolean;
  /** Appelé avec le loft modifié (déjà vérifié par `createLoft`). */
  readonly onChange: (volume: ILoftVolume) => void;
}

/** Modification d'un loft. */
type LoftChange = Partial<Pick<ILoftVolume, "axis" | "sections" | "interpolation" | "offset">>;

/**
 * Loft modifié, vérifié par `createLoft` (axe de longueur nulle, sections mal ordonnées…).
 *
 * @param volume - Loft.
 * @param change - Modification.
 * @returns Le nouveau loft.
 */
function rebuild(volume: ILoftVolume, change: LoftChange): ILoftVolume {
  const next = { ...volume, ...change };
  return createLoft(next.axis, next.sections, next.interpolation, next.offset ?? 0);
}

/** Coordonnée d'une extrémité de l'axe. */
type AxisCoordinate = readonly ["from" | "to", "x" | "y"];

/** Champs de l'axe, dans l'ordre d'affichage, avec la clé de leur libellé. */
const AXIS_FIELDS = [
  [["from", "x"], "axisFromX"],
  [["from", "y"], "axisFromY"],
  [["to", "x"], "axisToX"],
  [["to", "y"], "axisToY"],
] as const satisfies readonly (readonly [AxisCoordinate, string])[];

/**
 * Axe dont une coordonnée change.
 *
 * @param axis - Axe.
 * @param coordinate - Extrémité et coordonnée.
 * @param value - Nouvelle valeur (mm).
 * @returns L'axe.
 */
function axisWith(axis: ILineSegment, [end, key]: AxisCoordinate, value: number): ILineSegment {
  const point = axis[end];
  return { ...axis, [end]: key === "x" ? vec2(value, point.y) : vec2(point.x, value) };
}

/**
 * Champs des extrémités de l'axe d'un loft.
 *
 * @param props - Props des champs et fonction de mise à jour.
 * @returns Les champs.
 */
function AxisFields(
  props: ILoftFieldsProps & { readonly update: (change: () => LoftChange) => void },
): ReactElement {
  const locale = useShapeUiLocale().volume;
  const { volume, unit, disabled, update } = props;
  return (
    <>
      {AXIS_FIELDS.map(([coordinate, label]) => (
        <NumberField
          key={label}
          label={locale[label]}
          value={volume.axis[coordinate[0]][coordinate[1]]}
          unit={unit}
          disabled={disabled}
          onCommit={(value) => {
            update(() => ({ axis: axisWith(volume.axis, coordinate, value) }));
          }}
        />
      ))}
    </>
  );
}

/**
 * Champs d'un loft : axe, interpolation, décalage en hauteur et sections (texte JSON). Une
 * saisie refusée par `createLoft` ou illisible est annoncée et ne change rien.
 *
 * @param props - Voir {@link ILoftFieldsProps}.
 * @returns Les champs.
 * @internal
 */
export function LoftFields(props: ILoftFieldsProps): ReactElement {
  const locale = useShapeUiLocale().volume;
  const guard = useGuardedAction();
  const { volume, unit, disabled, onChange } = props;
  const update = (change: () => LoftChange): void => {
    guard(() => {
      onChange(rebuild(volume, change()));
    });
  };
  return (
    <Stack spacing={1.5}>
      <AxisFields {...props} update={update} />
      <TextField
        select
        size="small"
        label={locale.interpolation}
        value={volume.interpolation}
        disabled={disabled}
        onChange={(event) => {
          update(() => ({ interpolation: event.target.value as ESectionInterpolation }));
        }}
      >
        {Object.values(ESectionInterpolation).map((interpolation) => (
          <MenuItem key={interpolation} value={interpolation}>
            {locale.interpolations[interpolation]}
          </MenuItem>
        ))}
      </TextField>
      <NumberField
        label={locale.offset}
        value={volume.offset ?? 0}
        unit={unit}
        disabled={disabled}
        onCommit={(offset) => {
          update(() => ({ offset }));
        }}
      />
      <TextCommitField
        size="small"
        label={locale.sections}
        value={sectionsToText(volume.sections)}
        helperText={locale.sectionsHelp}
        disabled={disabled}
        onCommit={(text) => {
          const message = interpolate(locale.sectionsInvalid, { message: locale.sectionsHelp });
          update(() => ({ sections: parseSections(text, message) }));
        }}
      />
    </Stack>
  );
}
