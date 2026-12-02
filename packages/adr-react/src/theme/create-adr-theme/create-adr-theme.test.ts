import type { CssVarsTheme, Theme } from "@mui/material/styles";
import { describe, expect, it } from "vitest";

import { EAdrAccent } from "../adr-accent";
import { createAdrTheme } from "./create-adr-theme";

type SchemeTheme = Theme & CssVarsTheme;

/**
 * Palette d'un mode du thème.
 *
 * @param theme - Thème créé.
 * @param mode - Mode voulu.
 * @returns La palette.
 */
function paletteOf(theme: Theme, mode: "light" | "dark"): SchemeTheme["palette"] {
  const schemes = (theme as SchemeTheme).colorSchemes as Record<
    string,
    { palette: SchemeTheme["palette"] }
  >;
  return schemes[mode]!.palette;
}

describe("createAdrTheme", () => {
  it("utilise l'accent corail par défaut, en couleur de texte lisible", () => {
    const light = paletteOf(createAdrTheme(), "light");
    expect(light.primary.main).toBe("#b5452e");
    expect(light.primary.contrastText).toBe("#fff");
    expect(light.background.default).toBe("#faf6f0");
    expect(light.background.paper).toBe("#fffdfa");
    expect(light.divider).toBe("#e5ddd1");
  });

  it("reprend les tokens de l'accent choisi dans les deux modes", () => {
    const theme = createAdrTheme({ accent: EAdrAccent.REACT });
    expect(paletteOf(theme, "light").primary).toMatchObject({
      main: "#2160c4",
      dark: "#1c53ab",
      light: "#e3ecfa",
      contrastText: "#fff",
    });
    expect(paletteOf(theme, "dark").primary).toMatchObject({
      main: "#7aaef5",
      contrastText: "#171412",
    });
    expect(paletteOf(theme, "dark").background.default).toBe("#171412");
  });

  it("assombrit le survol quand le texte de l'accent diffère de son aplat", () => {
    const { dark } = paletteOf(createAdrTheme({ accent: EAdrAccent.CORAL }), "light").primary;
    expect(dark).not.toBe("#b5452e");
    expect(dark).toMatch(/^rgb|^#/);
  });

  it("prend les couleurs d'état dans les palettes des sections", () => {
    const light = paletteOf(createAdrTheme(), "light");
    expect(light.error.main).toBe("#b3242c");
    expect(light.success.main).toBe("#2b7548");
    expect(light.info.main).toBe("#2160c4");
  });

  it("suit l'attribut data-theme de <html> et démarre en clair", () => {
    const theme = createAdrTheme() as SchemeTheme;
    expect(theme.defaultColorScheme).toBe("light");
    expect(theme.getColorSchemeSelector("dark")).toBe('[data-theme="dark"] &');
  });

  it("supprime les ombres et le ripple, et impose des cibles de 44 px", () => {
    const theme = createAdrTheme();
    expect(new Set(theme.shadows)).toEqual(new Set(["none"]));
    expect(theme.components?.MuiButtonBase?.defaultProps?.disableRipple).toBe(true);
    expect(theme.components?.MuiButton?.styleOverrides?.root).toMatchObject({ minHeight: 44 });
    expect(theme.components?.MuiLink?.defaultProps?.underline).toBe("always");
  });

  it("applique les surcharges MUI après le thème adr", () => {
    const theme = createAdrTheme({ overrides: { shape: { borderRadius: 4 } } });
    expect(theme.shape.borderRadius).toBe(4);
    expect(theme.typography.button.textTransform).toBe("none");
  });
});
