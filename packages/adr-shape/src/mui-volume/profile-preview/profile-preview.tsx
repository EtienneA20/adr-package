import { Box } from "@mui/material";
import type { ReactElement } from "react";

import { edgeProfileCurve } from "../../mesh";
import type { IVec2 } from "../../vector";
import { EEdgeFace, type EdgeProfile } from "../../volume";

/**
 * Propriétés de {@link ProfilePreview}.
 *
 * @internal
 */
export interface IProfilePreviewProps {
  /** Profil. */
  readonly profile: EdgeProfile;
  /** Épaisseur de la pièce (mm). */
  readonly thickness: number;
  /** Faces touchées. */
  readonly faces: EEdgeFace;
  /** Nom accessible de l'aperçu. */
  readonly label: string;
}

/**
 * Courbe du profil, ou `undefined` si elle ne peut pas être calculée (saisie incohérente).
 *
 * @param props - Profil, épaisseur et faces.
 * @returns Les points (distance, profondeur).
 */
function safeCurve(props: IProfilePreviewProps): IVec2[] | undefined {
  try {
    return [...edgeProfileCurve(props.profile, props.thickness, props.faces, 48)];
  } catch {
    return undefined;
  }
}

/**
 * Épaisseur restante au bord d'un profil.
 *
 * @param profile - Profil.
 * @param thickness - Épaisseur de la pièce (mm).
 * @param faces - Faces touchées.
 * @returns L'épaisseur au bord (mm), ou `undefined` si le profil est incalculable.
 * @internal
 */
export function edgeThicknessOf(
  profile: EdgeProfile,
  thickness: number,
  faces: EEdgeFace,
): number | undefined {
  const curve = safeCurve({ profile, thickness, faces, label: "" });
  const depth = curve?.[0]?.y;
  if (depth === undefined) return undefined;
  return thickness - (faces === EEdgeFace.BOTH ? 2 : 1) * depth;
}

/**
 * Aperçu d'un profil de bord : demi-coupe de la pièce près du bord (le bord à gauche), la
 * matière retirée par le profil sur les faces touchées, à l'échelle sur les deux axes.
 *
 * @param props - Profil, épaisseur, faces et nom accessible.
 * @returns L'aperçu (SVG, rôle `img`).
 * @internal
 */
export function ProfilePreview(props: IProfilePreviewProps): ReactElement {
  const { thickness, faces } = props;
  const curve = safeCurve(props) ?? [{ x: 0, y: 0 }];
  const reach = Math.max(...curve.map(({ x }) => x), thickness);
  const length = reach * 1.25;
  const half = thickness / 2;
  const top = faces === EEdgeFace.BOTTOM ? 0 : 1;
  const bottom = faces === EEdgeFace.TOP ? 0 : 1;
  const upper = curve.map(({ x, y }) => `${String(x)},${String(-(half - top * y))}`);
  const lower = curve.map(({ x, y }) => `${String(x)},${String(half - bottom * y)}`).reverse();
  const path = `M${[...upper, `${String(length)},${String(-half)}`, `${String(length)},${String(half)}`, ...lower].join("L")}Z`;
  return (
    <Box
      component="svg"
      role="img"
      aria-label={props.label}
      viewBox={`${String(-0.05 * length)} ${String(-half * 1.2)} ${String(length * 1.1)} ${String(thickness * 1.4)}`}
      preserveAspectRatio="xMidYMid meet"
      sx={{ width: "100%", height: 96, display: "block", color: "primary.main" }}
    >
      <path
        d={path}
        fill="currentColor"
        fillOpacity={0.15}
        stroke="currentColor"
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
    </Box>
  );
}
