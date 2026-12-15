import { createAdrTheme } from "@etiennea20/adr-react/mui";
import { createTheme, type Theme, ThemeProvider } from "@mui/material";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { useMuiCanvasTheme } from "./use-mui-canvas-theme";

/** Fond de la palette d'un schéma de couleurs d'un thème à variables CSS. */
type SchemeBackgrounds = Partial<
  Record<
    "light" | "dark",
    { readonly palette: { readonly background: { readonly default: string } } }
  >
>;

/**
 * Fond d'un schéma de couleurs du thème.
 *
 * @param theme - Thème créé avec `cssVariables`.
 * @param scheme - Schéma.
 * @returns La couleur de fond.
 */
function backgroundOf(theme: Theme, scheme: "light" | "dark"): string | undefined {
  return (theme as unknown as { colorSchemes: SchemeBackgrounds }).colorSchemes[scheme]?.palette
    .background.default;
}

/**
 * Rend le hook sous un thème MUI.
 *
 * @param theme - Thème MUI.
 * @returns Le résultat du rendu.
 */
function setup(theme: Theme) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ThemeProvider theme={theme}>{children}</ThemeProvider>
  );
  return renderHook(() => useMuiCanvasTheme(), { wrapper });
}

describe("useMuiCanvasTheme", () => {
  afterEach(() => {
    delete document.documentElement.dataset.theme;
  });

  it("suit le mode clair / sombre d'un thème à variables CSS", async () => {
    const theme = createAdrTheme();
    const { result } = setup(theme);
    const light = result.current;
    expect(light.colors.background).toBe(backgroundOf(theme, "light"));
    await act(async () => {
      document.documentElement.dataset.theme = "dark";
      await Promise.resolve();
    });
    expect(result.current.colors.background).toBe(backgroundOf(theme, "dark"));
    expect(result.current.colors.background).not.toBe(light.colors.background);
  });

  it("lit la palette unique d'un thème sans schémas de couleurs", () => {
    const theme = createTheme({ palette: { background: { default: "#123456" } } });
    const { result, rerender } = setup(theme);
    const first = result.current;
    rerender();
    expect(first.colors.background).toBe("#123456");
    expect(result.current).toBe(first);
  });
});
