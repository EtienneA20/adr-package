import type { SxProps, Theme } from "@mui/material";

/**
 * Props communes aux panneaux de `/mui`.
 *
 * @example
 * ```tsx
 * const props: IShapePanelProps = { sx: { border: 0, p: 0 } };
 * <PartList {...props} />;
 * ```
 * @since 0.3.0
 */
export interface IShapePanelProps {
  /** Styles MUI ajoutés au cadre du panneau (ils l'emportent sur les styles par défaut). */
  readonly sx?: SxProps<Theme>;
}
