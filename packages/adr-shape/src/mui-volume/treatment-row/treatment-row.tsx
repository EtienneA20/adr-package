import { interpolate } from "@etiennea20/adr-misc";
import { TooltipIconButton } from "@etiennea20/adr-react/mui";
import { MenuItem, Stack, TextField, Typography } from "@mui/material";
import type { ReactElement } from "react";

import type { IPart } from "../../document";
import { DeleteIcon } from "../../mui-icons";
import { useShapeUiLocale } from "../../mui-theme";
import type { ELengthUnit } from "../../units";
import { EEdgeFace, type IEdgeTreatment } from "../../volume";
import { EdgeProfileEditor } from "../edge-profile-editor";

/**
 * Props de {@link TreatmentRow}.
 *
 * @internal
 */
export interface ITreatmentRowProps {
  /** Pièce (plages de bord nommées). */
  readonly part: IPart;
  /** Traitement édité. */
  readonly treatment: IEdgeTreatment;
  /** Rang du traitement (à partir de 0). */
  readonly index: number;
  /** Épaisseur de la plaque (mm). */
  readonly thickness: number;
  /** Unité d'affichage des longueurs. */
  readonly unit: ELengthUnit;
  /** Champs en lecture seule. */
  readonly disabled: boolean;
  /** Appelé avec le traitement modifié. */
  readonly onChange: (treatment: IEdgeTreatment) => void;
  /** Appelé pour supprimer le traitement. */
  readonly onRemove: () => void;
}

/**
 * Traitement aux plages données : aucune plage veut dire tout le contour (clé absente).
 *
 * @param treatment - Traitement.
 * @param names - Noms des plages choisies.
 * @returns Le traitement.
 */
function withRanges(treatment: IEdgeTreatment, names: readonly string[]): IEdgeTreatment {
  const { id, faces, profile } = treatment;
  return names.length === 0 ? { id, faces, profile } : { id, faces, profile, edgeRanges: names };
}

/**
 * Sélecteur des plages de bord d'un traitement (choix multiple ; vide : tout le contour).
 *
 * @param props - Props de la ligne.
 * @returns Le sélecteur.
 */
function RangeSelect(props: ITreatmentRowProps): ReactElement {
  const locale = useShapeUiLocale().volume;
  const { part, treatment, disabled, onChange } = props;
  return (
    <TextField
      select
      size="small"
      label={locale.ranges}
      value={treatment.edgeRanges ?? []}
      disabled={disabled || part.edgeRanges.length === 0}
      slotProps={{
        inputLabel: { shrink: true },
        select: {
          multiple: true,
          displayEmpty: true,
          renderValue: (selected) => {
            const names = selected as readonly string[];
            return names.length === 0 ? locale.wholeContour : names.join(", ");
          },
        },
      }}
      onChange={(event) => {
        const value = event.target.value as unknown as string[] | string;
        onChange(withRanges(treatment, typeof value === "string" ? value.split(",") : value));
      }}
    >
      {part.edgeRanges.map(({ name }) => (
        <MenuItem key={name} value={name}>
          {name}
        </MenuItem>
      ))}
    </TextField>
  );
}

/**
 * Ligne d'un traitement de bord : plages, faces, profil (avec aperçu) et suppression.
 *
 * @param props - Voir {@link ITreatmentRowProps}.
 * @returns La ligne.
 * @internal
 */
export function TreatmentRow(props: ITreatmentRowProps): ReactElement {
  const locale = useShapeUiLocale().volume;
  const { treatment, index, thickness, unit, disabled, onChange, onRemove } = props;
  const rank = index + 1;
  return (
    <Stack spacing={1.5} role="group" aria-label={interpolate(locale.treatment, { index: rank })}>
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
        <Typography variant="subtitle2">
          {interpolate(locale.treatment, { index: rank })}
        </Typography>
        <TooltipIconButton
          label={interpolate(locale.removeTreatment, { index: rank })}
          icon={<DeleteIcon fontSize="small" />}
          color="error"
          disabled={disabled}
          onClick={onRemove}
        />
      </Stack>
      <RangeSelect {...props} />
      <TextField
        select
        size="small"
        label={locale.faces}
        value={treatment.faces}
        disabled={disabled}
        onChange={(event) => {
          onChange({ ...treatment, faces: event.target.value as EEdgeFace });
        }}
      >
        {Object.values(EEdgeFace).map((face) => (
          <MenuItem key={face} value={face}>
            {locale.faceKinds[face]}
          </MenuItem>
        ))}
      </TextField>
      <EdgeProfileEditor
        value={treatment.profile}
        thickness={thickness}
        faces={treatment.faces}
        unit={unit}
        disabled={disabled}
        onChange={(profile) => {
          onChange({ ...treatment, profile });
        }}
      />
    </Stack>
  );
}
