import { Button, Divider, Stack, Typography } from "@mui/material";
import type { ReactElement } from "react";

import type { IPart } from "../../document";
import { NumberField } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import type { ELengthUnit } from "../../units";
import type { IEdgeTreatment, IExtrusionVolume } from "../../volume";
import { TreatmentRow } from "../treatment-row";
import { newTreatment } from "../volume-defaults";

/**
 * Props de {@link ExtrusionFields}.
 *
 * @internal
 */
export interface IExtrusionFieldsProps {
  /** Pièce. */
  readonly part: IPart;
  /** Plaque éditée. */
  readonly volume: IExtrusionVolume;
  /** Unité d'affichage des longueurs. */
  readonly unit: ELengthUnit;
  /** Champs en lecture seule. */
  readonly disabled: boolean;
  /** Appelé avec la plaque modifiée. */
  readonly onChange: (volume: IExtrusionVolume) => void;
}

/**
 * Plaque aux traitements donnés.
 *
 * @param volume - Plaque.
 * @param edges - Traitements.
 * @returns La plaque.
 */
function withEdges(volume: IExtrusionVolume, edges: readonly IEdgeTreatment[]): IExtrusionVolume {
  return { ...volume, edges };
}

/**
 * Lignes des traitements de bord d'une plaque.
 *
 * @param props - Props des champs.
 * @returns Les lignes.
 */
function TreatmentList(props: IExtrusionFieldsProps): ReactElement {
  const { part, volume, unit, disabled, onChange } = props;
  return (
    <>
      {volume.edges.map((treatment, index) => (
        <Stack key={treatment.id} spacing={1.5}>
          <Divider />
          <TreatmentRow
            part={part}
            treatment={treatment}
            index={index}
            thickness={volume.thickness}
            unit={unit}
            disabled={disabled}
            onChange={(next) => {
              onChange(
                withEdges(
                  volume,
                  volume.edges.map((item, at) => (at === index ? next : item)),
                ),
              );
            }}
            onRemove={() => {
              onChange(
                withEdges(
                  volume,
                  volume.edges.filter((_item, at) => at !== index),
                ),
              );
            }}
          />
        </Stack>
      ))}
    </>
  );
}

/**
 * Champs d'une plaque : épaisseur, décalage en hauteur et traitements de bord.
 *
 * @param props - Voir {@link IExtrusionFieldsProps}.
 * @returns Les champs.
 * @internal
 */
export function ExtrusionFields(props: IExtrusionFieldsProps): ReactElement {
  const locale = useShapeUiLocale().volume;
  const { volume, unit, disabled, onChange } = props;
  return (
    <Stack spacing={1.5}>
      <NumberField
        label={locale.thickness}
        value={volume.thickness}
        unit={unit}
        min={0.01}
        disabled={disabled}
        onCommit={(thickness) => {
          onChange({ ...volume, thickness });
        }}
      />
      <NumberField
        label={locale.offset}
        value={volume.offset ?? 0}
        unit={unit}
        disabled={disabled}
        onCommit={(offset) => {
          onChange({ ...volume, offset });
        }}
      />
      <Typography variant="subtitle2">{locale.treatments}</Typography>
      <TreatmentList {...props} />
      <Button
        variant="outlined"
        size="small"
        disabled={disabled}
        onClick={() => {
          onChange(withEdges(volume, [...volume.edges, newTreatment(volume)]));
        }}
      >
        {locale.addTreatment}
      </Button>
    </Stack>
  );
}
