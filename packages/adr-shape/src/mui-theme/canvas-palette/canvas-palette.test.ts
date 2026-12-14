import { createTheme } from "@mui/material";
import { describe, expect, it } from "vitest";

import { DARK_CANVAS_THEME, DEFAULT_CANVAS_THEME } from "../../react-konva";
import { canvasThemeFromPalette } from "./canvas-palette";

describe("canvasThemeFromPalette", () => {
  it("dérive les couleurs du canevas de la palette claire", () => {
    const { palette } = createTheme({
      palette: {
        primary: { main: "#d9480f" },
        secondary: { main: "#5c554e" },
        info: { main: "#1971c2" },
        background: { default: "#faf9f7", paper: "#ffffff" },
        text: { primary: "#2e2a26", secondary: "#5c554e" },
      },
    });
    const theme = canvasThemeFromPalette(palette, "Inter");
    expect(theme.colors).toMatchObject({
      background: "#faf9f7",
      part: "#2e2a26",
      partFill: "rgba(46, 42, 38, 0.06)",
      selection: "#d9480f",
      hover: "rgba(217, 72, 15, 0.6)",
      anchorFill: "#ffffff",
      guide: "#5c554e",
      dimension: "#1971c2",
      symmetryAxis: "#1971c2",
      error: palette.error.main,
      warning: palette.warning.main,
    });
    expect(theme.fontFamily).toBe("Inter");
    expect(theme.sizes).toBe(DEFAULT_CANVAS_THEME.sizes);
  });

  it("garde les tailles et la police du thème sombre en mode sombre", () => {
    const { palette } = createTheme({ palette: { mode: "dark" } });
    const theme = canvasThemeFromPalette(palette);
    expect(theme.sizes).toBe(DARK_CANVAS_THEME.sizes);
    expect(theme.fontFamily).toBe(DARK_CANVAS_THEME.fontFamily);
    expect(theme.colors.background).toBe(palette.background.default);
  });

  it("garde une couleur que MUI ne sait pas rendre transparente", () => {
    const { palette } = createTheme();
    const theme = canvasThemeFromPalette({
      ...palette,
      text: { ...palette.text, primary: "color-mix(in srgb, red, blue)" },
    });
    expect(theme.colors.grid).toBe("color-mix(in srgb, red, blue)");
  });
});
