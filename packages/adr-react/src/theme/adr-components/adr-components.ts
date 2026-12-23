import type { Components, CssVarsTheme, Theme } from "@mui/material/styles";

import { DIALOG_IN_ANIMATION, MOTION_OK } from "../../mui-shared";

/** Rayon des boutons, éléments de menu et pastilles (`--adr-radius-sm`). */
const RADIUS_SM = "0.4rem";
/** Hauteur minimale d'une cible tactile. */
const TOUCH_TARGET = 44;

/**
 * Variables CSS du thème : présentes car le thème est créé avec `cssVariables`, elles suivent
 * le mode (`html[data-theme]`) sans recalcul côté JavaScript.
 *
 * @param theme - Thème reçu par une surcharge de style.
 * @returns Les variables du thème.
 */
function varsOf(theme: Theme): CssVarsTheme["vars"] {
  return (
    (theme as Theme & Partial<CssVarsTheme>).vars ?? (theme as unknown as CssVarsTheme["vars"])
  );
}

/**
 * Contour de focus des conventions d'UI : 2 px en couleur d'accent, décalé de 2 px.
 *
 * @param theme - Thème courant.
 * @returns Le style du focus visible.
 */
function focusRing(theme: Theme): Record<string, string | number> {
  return { outline: `2px solid ${varsOf(theme).palette.primary.main}`, outlineOffset: 2 };
}

/**
 * Dialogue mis en avant : page floutée derrière, arrivée avec une légère mise à l'échelle.
 *
 * @returns Les surcharges de `Dialog`.
 */
function dialogComponent(): NonNullable<Components<Theme>["MuiDialog"]> {
  return {
    styleOverrides: {
      // S'ajoute au voile de MUI, qui suffit seul si le navigateur ne floute pas.
      root: { "& > .MuiBackdrop-root": { backdropFilter: "blur(6px)" } },
      paper: {
        // Concentrique avec les boutons, à 8 px du bord (`DialogActions`).
        "&:not(.MuiDialog-paperFullScreen)": { borderRadius: `calc(${RADIUS_SM} + 8px)` },
        [MOTION_OK]: { animation: DIALOG_IN_ANIMATION },
      },
    },
  };
}

/**
 * Surcharges des composants MUI pour respecter le skill `adr-ui-design` : aplats et bordures
 * fines, aucune ombre ni effet qui suit le pointeur (ripple désactivé), cibles de 44 px, focus
 * visible, liens soulignés, en-têtes de tableau atténués, page floutée derrière un dialogue,
 * mouvements neutralisés quand l'utilisateur les réduit.
 *
 * @returns Les surcharges de composants.
 * @internal
 */
export function adrComponents(): Components<Theme> {
  return {
    MuiCssBaseline: {
      styleOverrides: {
        "::selection": { backgroundColor: "var(--mui-palette-action-selected)" },
        "@media (prefers-reduced-motion: reduce)": {
          "*, *::before, *::after": {
            animationDuration: "0ms !important",
            transitionDuration: "0ms !important",
          },
        },
      },
    },
    MuiButtonBase: {
      defaultProps: { disableRipple: true },
      styleOverrides: { root: ({ theme }) => ({ "&.Mui-focusVisible": focusRing(theme) }) },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: RADIUS_SM,
          fontWeight: 600,
          textTransform: "none",
          minHeight: TOUCH_TARGET,
        },
        sizeSmall: { minHeight: 32 },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: { borderRadius: RADIUS_SM },
        sizeMedium: { minWidth: TOUCH_TARGET, minHeight: TOUCH_TARGET },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { backgroundImage: "none" } },
    },
    MuiCard: {
      defaultProps: { variant: "outlined" },
      styleOverrides: { root: { borderRadius: "0.875rem" } },
    },
    MuiDialog: dialogComponent(),
    MuiLink: {
      defaultProps: { underline: "always" },
      styleOverrides: { root: { textUnderlineOffset: "0.2em", textDecorationThickness: 1 } },
    },
    MuiTableCell: {
      styleOverrides: {
        head: ({ theme }) => ({
          backgroundColor: varsOf(theme).palette.action.hover,
          fontWeight: 600,
        }),
      },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiTooltip: { defaultProps: { arrow: true } },
  };
}
