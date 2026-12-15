import { alpha, type Palette } from "@mui/material";

import { DARK_CANVAS_THEME, DEFAULT_CANVAS_THEME, type ICanvasTheme } from "../../react-konva";

/**
 * Couleurs d'une palette MUI dont le thème du canevas est dérivé : une palette MUI
 * (`theme.palette`, ou celle d'un schéma de couleurs) convient telle quelle. Les couleurs
 * doivent être résolues (`#rrggbb`, `rgb()`, `hsl()`) : Konva dessine dans un `<canvas>` et
 * ne lit pas les variables CSS.
 *
 * @example
 * ```ts
 * const palette: ICanvasPalette = theme.colorSchemes.dark?.palette ?? theme.palette;
 * ```
 * @since 0.1.0
 */
export type ICanvasPalette = Pick<
  Palette,
  | "mode"
  | "primary"
  | "secondary"
  | "error"
  | "warning"
  | "info"
  | "text"
  | "background"
  | "divider"
>;

/**
 * Couleur avec transparence, ou la couleur d'origine si MUI ne sait pas la lire
 * (`color-mix()`, nom CSS) : mieux vaut un trait opaque qu'une erreur au rendu.
 *
 * @param color - Couleur résolue.
 * @param opacity - Opacité entre 0 et 1.
 * @returns La couleur transparente.
 */
function translucent(color: string, opacity: number): string {
  try {
    return alpha(color, opacity);
  } catch {
    return color;
  }
}

/**
 * Dérive le thème du canevas (`ICanvasTheme` de `/react-konva`) d'une palette MUI : fond et
 * traits depuis `background` et `text`, sélection et poignées en couleur principale, guides
 * d'aimantation en couleur secondaire, cotes et axe de symétrie en `info`, problèmes en
 * `error` / `warning`. Les tailles viennent du thème de base. À utiliser pour accorder un
 * `ShapeCanvas` à un thème MUI sans `ShapeEditor` (qui le fait lui-même).
 *
 * @param palette - Palette MUI résolue.
 * @param fontFamily - Police des textes du canevas (cotes, règles) ; celle du thème de base
 *   par défaut.
 * @returns Le thème du canevas.
 * @example
 * ```tsx
 * const theme = useTheme();
 * <ShapeCanvas theme={canvasThemeFromPalette(theme.palette, theme.typography.fontFamily)} />;
 * ```
 * @since 0.1.0
 */
export function canvasThemeFromPalette(palette: ICanvasPalette, fontFamily?: string): ICanvasTheme {
  const base = palette.mode === "dark" ? DARK_CANVAS_THEME : DEFAULT_CANVAS_THEME;
  const text = palette.text.primary;
  return {
    sizes: base.sizes,
    fontFamily: fontFamily ?? base.fontFamily,
    colors: {
      background: palette.background.default,
      grid: translucent(text, 0.07),
      gridMajor: translucent(text, 0.16),
      part: text,
      partFill: translucent(text, 0.06),
      partLocked: palette.text.secondary,
      selection: palette.primary.main,
      hover: translucent(palette.primary.main, 0.6),
      anchor: text,
      anchorFill: palette.background.paper,
      handle: palette.primary.main,
      guide: palette.secondary.main,
      dimension: palette.info.main,
      ruler: palette.background.paper,
      rulerText: palette.text.secondary,
      error: palette.error.main,
      warning: palette.warning.main,
      referenceFrame: palette.divider,
      symmetryAxis: palette.info.main,
    },
  };
}
