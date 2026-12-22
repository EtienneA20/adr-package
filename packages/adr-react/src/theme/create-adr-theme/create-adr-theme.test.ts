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

  it("prend les couleurs du projet, sans reste des couleurs adr", () => {
    const light = {
      background: "#ffffff",
      surface: "#fafafa",
      text: "#101010",
      accent: "#0b5cad",
      success: "#1b6e3c",
      error: "#b3261e",
    };
    const dark = {
      ...light,
      background: "#101010",
      surface: "#181818",
      text: "#f0f0f0",
      accent: "#8ab8f0",
      info: "#66d9e8",
      textSecondary: "#b0b0b0",
      border: "#333333",
      muted: "#222222",
    };
    const theme = createAdrTheme({ accent: EAdrAccent.NEST, palette: { light, dark } });
    const lightPalette = paletteOf(theme, "light");
    expect(lightPalette.primary).toMatchObject({ main: "#0b5cad", contrastText: "#ffffff" });
    expect(lightPalette.primary).toHaveProperty("mainChannel", "11 92 173");
    expect(lightPalette.info.main).toBe("#0b5cad");
    expect(lightPalette.text.secondary).toBe("#585858");
    expect(paletteOf(theme, "dark")).toMatchObject({
      primary: { main: "#8ab8f0", contrastText: "#000000" },
      info: { main: "#66d9e8" },
      text: { secondary: "#b0b0b0" },
      divider: "#333333",
      action: { hover: "#222222" },
    });
    for (const mode of ["light", "dark"] as const) {
      const adr = JSON.stringify(paletteOf(createAdrTheme(), mode));
      const { primary, error, success, divider } = paletteOf(theme, mode);
      for (const color of [primary.main, primary.dark, error.dark, success.light, divider]) {
        expect(adr).not.toContain(color);
      }
    }
    const single = createAdrTheme({ palette: { light } });
    expect(paletteOf(single, "dark").background.default).toBe("#ffffff");
  });

  it("refuse une couleur de projet qui n'est pas hexadécimale", () => {
    const light = {
      background: "white",
      surface: "#fff",
      text: "#111",
      accent: "#0b5cad",
      success: "#1b6e3c",
      error: "#b3261e",
    };
    expect(() => createAdrTheme({ palette: { light } })).toThrow();
  });

  it("floute la page derrière un dialogue et arrondit son cadre autour des boutons", () => {
    const styles = createAdrTheme().components?.MuiDialog?.styleOverrides;
    expect(styles?.root).toEqual({ "& > .MuiBackdrop-root": { backdropFilter: "blur(6px)" } });
    expect(JSON.stringify(styles?.paper)).toContain("calc(0.4rem + 8px)");
  });

  it("applique les surcharges MUI après le thème adr", () => {
    const theme = createAdrTheme({ overrides: { shape: { borderRadius: 4 } } });
    expect(theme.shape.borderRadius).toBe(4);
    expect(theme.typography.button.textTransform).toBe("none");
  });
});
