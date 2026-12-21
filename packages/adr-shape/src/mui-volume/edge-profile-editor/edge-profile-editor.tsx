import { interpolate } from "@etiennea20/adr-misc";
import {
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
  type SxProps,
  type Theme,
} from "@mui/material";
import type { ReactElement } from "react";

import { NumberField, mergeSx } from "../../mui-shared";
import { useShapeUiLocale } from "../../mui-theme";
import { degreesToRadians, type ELengthUnit, radiansToDegrees } from "../../units";
import { type EdgeProfile, type EEdgeFace, EEdgeProfileKind } from "../../volume";
import { DEFAULT_MICRO_BEVEL, defaultProfile } from "../profile-defaults";
import { edgeThicknessOf, ProfilePreview } from "../profile-preview";

/**
 * Props de {@link EdgeProfileEditor}.
 *
 * @example
 * ```tsx
 * const props: IEdgeProfileEditorProps = {
 *   value: { kind: EEdgeProfileKind.ROUNDED, radius: 1 },
 *   onChange: setProfile,
 *   thickness: 4,
 *   faces: EEdgeFace.BOTH,
 * };
 * ```
 * @since 0.1.0
 */
export interface IEdgeProfileEditorProps {
  /** Profil édité (contrôlé). */
  readonly value: EdgeProfile;
  /** Appelé avec le nouveau profil à chaque modification validée. */
  readonly onChange: (profile: EdgeProfile) => void;
  /** Épaisseur de la pièce (mm) : échelle de l'aperçu et des valeurs proposées. */
  readonly thickness: number;
  /** Faces touchées par le profil (aperçu). */
  readonly faces: EEdgeFace;
  /** Unité d'affichage des longueurs (millimètre par défaut). */
  readonly unit?: ELengthUnit;
  /** Champs en lecture seule. */
  readonly disabled?: boolean;
  /** Styles MUI ajoutés au cadre de l'éditeur. */
  readonly sx?: SxProps<Theme>;
}

/** Champ numérique d'un profil. */
type ProfileField = "width" | "edgeThickness" | "height" | "radius" | "bulge" | "depth";

/** Champs numériques de chaque nature de profil, dans l'ordre d'affichage. */
const FIELDS: Readonly<Record<EEdgeProfileKind, readonly ProfileField[]>> = {
  [EEdgeProfileKind.FLAT]: ["width", "edgeThickness"],
  [EEdgeProfileKind.BEVEL]: ["width", "height"],
  [EEdgeProfileKind.CONCAVE]: ["width", "edgeThickness", "radius"],
  [EEdgeProfileKind.CONVEX]: ["width", "edgeThickness", "bulge"],
  [EEdgeProfileKind.ROUNDED]: ["radius"],
  [EEdgeProfileKind.CUSTOM]: ["width", "depth"],
};

/**
 * Valeur d'un champ numérique du profil.
 *
 * @param profile - Profil.
 * @param field - Champ (présent pour la nature du profil, voir `FIELDS`).
 * @returns La valeur.
 */
function fieldValue(profile: EdgeProfile, field: ProfileField): number {
  return (profile as unknown as Readonly<Record<ProfileField, number>>)[field];
}

/**
 * Natures proposées : toutes sauf la courbe libre, qui n'apparaît que si le profil en est une
 * (sa courbe vient de l'application).
 *
 * @param current - Nature du profil édité.
 * @returns Les natures.
 */
function kindsFor(current: EEdgeProfileKind): EEdgeProfileKind[] {
  return Object.values(EEdgeProfileKind).filter(
    (kind) => kind !== EEdgeProfileKind.CUSTOM || current === EEdgeProfileKind.CUSTOM,
  );
}

/**
 * Interrupteur et champs du micro-biseau (profils plat et creux).
 *
 * @param props - Props de l'éditeur.
 * @returns Les champs, ou `null` si le profil n'a pas de micro-biseau possible.
 */
function MicroBevelFields(props: IEdgeProfileEditorProps): ReactElement | null {
  const locale = useShapeUiLocale().volume;
  const { value, onChange, unit, disabled } = props;
  if (value.kind !== EEdgeProfileKind.FLAT && value.kind !== EEdgeProfileKind.CONCAVE) {
    return null;
  }
  const { microBevel, ...rest } = value;
  return (
    <>
      <FormControlLabel
        label={locale.microBevel}
        control={
          <Switch
            checked={microBevel !== undefined}
            disabled={disabled}
            onChange={(_event, checked) => {
              onChange(checked ? { ...rest, microBevel: DEFAULT_MICRO_BEVEL } : rest);
            }}
          />
        }
      />
      {microBevel && (
        <>
          <NumberField
            label={locale.microBevelWidth}
            value={microBevel.width}
            {...(unit ? { unit } : {})}
            min={0}
            disabled={disabled}
            onCommit={(width) => {
              onChange({ ...rest, microBevel: { ...microBevel, width } });
            }}
          />
          <NumberField
            label={locale.microBevelAngle}
            value={radiansToDegrees(microBevel.angle)}
            suffix="°"
            min={1}
            max={89}
            decimals={1}
            disabled={disabled}
            onCommit={(degrees) => {
              onChange({
                ...rest,
                microBevel: { ...microBevel, angle: degreesToRadians(degrees) },
              });
            }}
          />
        </>
      )}
    </>
  );
}

/**
 * Champ numérique d'un profil.
 *
 * @param props - Props de l'éditeur et champ.
 * @returns Le champ.
 */
function ProfileNumberField(
  props: IEdgeProfileEditorProps & { readonly field: ProfileField },
): ReactElement {
  const locale = useShapeUiLocale().volume;
  const { value, onChange, unit, disabled, field } = props;
  const ratio = field === "bulge";
  return (
    <NumberField
      label={locale[field]}
      value={fieldValue(value, field)}
      {...(unit && !ratio ? { unit } : {})}
      min={0}
      {...(ratio ? { max: 1 } : {})}
      disabled={disabled}
      onCommit={(next) => {
        onChange({ ...value, [field]: next });
      }}
    />
  );
}

/**
 * Nom accessible de l'aperçu : nature du profil et épaisseur restante au bord.
 *
 * @param props - Props de l'éditeur.
 * @param template - Gabarit de la locale.
 * @param kinds - Libellés des natures.
 * @param separator - Séparateur décimal.
 * @returns Le nom.
 */
function previewLabel(
  props: IEdgeProfileEditorProps,
  template: string,
  kinds: Readonly<Record<EEdgeProfileKind, string>>,
  separator: string,
): string {
  const edge = edgeThicknessOf(props.value, props.thickness, props.faces);
  const text =
    edge === undefined ? "—" : `${String(Number(edge.toFixed(2)) + 0).replace(".", separator)} mm`;
  return interpolate(template, { profile: kinds[props.value.kind], edge: text });
}

/**
 * Éditeur d'un profil de bord, contrôlé : nature du profil (plat, chanfrein, creux, bombé,
 * arrondi ; courbe libre en lecture si l'application en fournit une), ses cotes, le
 * micro-biseau des profils plat et creux, et un aperçu en demi-coupe à l'échelle. Changer de
 * nature propose des valeurs à l'échelle de l'épaisseur. Utilisable seul, hors de l'éditeur
 * (configurateur), par exemple pour régler l'émouture d'une lame dans une démo.
 *
 * @param props - Voir {@link IEdgeProfileEditorProps}.
 * @returns L'éditeur.
 * @example
 * ```tsx
 * const [profile, setProfile] = useState<EdgeProfile>({
 *   kind: EEdgeProfileKind.FLAT,
 *   width: 12,
 *   edgeThickness: 0.4,
 * });
 * <EdgeProfileEditor value={profile} onChange={setProfile} thickness={4} faces={EEdgeFace.BOTH} />;
 * ```
 * @since 0.1.0
 */
export function EdgeProfileEditor(props: IEdgeProfileEditorProps): ReactElement {
  const ui = useShapeUiLocale();
  const locale = ui.volume;
  const { value, onChange, thickness, faces, disabled } = props;
  const custom = value.kind === EEdgeProfileKind.CUSTOM;
  return (
    <Stack spacing={1.5} sx={mergeSx(props.sx)}>
      <TextField
        select
        size="small"
        label={locale.profile}
        value={value.kind}
        disabled={disabled === true || custom}
        onChange={(event) => {
          const kind = event.target.value as Exclude<EEdgeProfileKind, "custom">;
          onChange(defaultProfile(kind, thickness));
        }}
      >
        {kindsFor(value.kind).map((kind) => (
          <MenuItem key={kind} value={kind}>
            {locale.profileKinds[kind]}
          </MenuItem>
        ))}
      </TextField>
      {custom && (
        <Typography variant="body2" color="text.secondary">
          {locale.customCurve}
        </Typography>
      )}
      {FIELDS[value.kind].map((field) => (
        <ProfileNumberField key={field} {...props} field={field} />
      ))}
      <MicroBevelFields {...props} />
      <ProfilePreview
        profile={value}
        thickness={thickness}
        faces={faces}
        label={previewLabel(props, locale.preview, locale.profileKinds, ui.editor.decimalSeparator)}
      />
    </Stack>
  );
}
