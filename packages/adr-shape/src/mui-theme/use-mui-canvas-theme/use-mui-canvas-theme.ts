import { useColorMode } from "@etiennea20/adr-react/mui";
import { useTheme } from "@mui/material";
import { useMemo } from "react";

import type { ICanvasTheme } from "../../react-konva";
import { canvasThemeFromPalette, type ICanvasPalette } from "../canvas-palette";

/**
 * Schémas de couleurs d'un thème créé avec `cssVariables` : le type `Theme` ne les déclare que
 * si l'application active l'augmentation de module de MUI.
 */
interface IColorSchemes {
  readonly colorSchemes?: Partial<Record<string, { readonly palette: ICanvasPalette }>>;
}

/**
 * Thème du canevas dérivé du thème MUI courant, dans le mode clair / sombre actif. Avec
 * `cssVariables` (thème d'`adr-react`), `theme.palette` reste celui du schéma par défaut : la
 * palette du mode actif est lue dans `theme.colorSchemes`, le mode étant celui de l'attribut
 * `data-theme` de `<html>` (`useColorMode` d'`adr-react`), et suivi quand il change. Un thème
 * sans schémas de couleurs donne sa palette unique.
 *
 * @returns Le thème à passer à `ShapeCanvas` (stable tant que le thème et le mode ne changent
 *   pas).
 * @example
 * ```tsx
 * const theme = useMuiCanvasTheme();
 * return <ShapeCanvas theme={theme} />;
 * ```
 * @since 0.1.0
 */
export function useMuiCanvasTheme(): ICanvasTheme {
  const theme = useTheme();
  const { mode } = useColorMode();
  return useMemo(() => {
    const palette: ICanvasPalette =
      (theme as IColorSchemes).colorSchemes?.[mode]?.palette ?? theme.palette;
    return canvasThemeFromPalette(palette, theme.typography.fontFamily);
  }, [theme, mode]);
}
