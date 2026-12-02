import { CssBaseline } from "@mui/material";
import { type Theme, ThemeProvider } from "@mui/material/styles";
import { type ReactElement, type ReactNode, useMemo } from "react";

import type { EAdrAccent } from "../adr-accent";
import { createAdrTheme } from "../create-adr-theme";

/**
 * Props de {@link AdrThemeProvider}.
 *
 * @example
 * ```tsx
 * const props: IAdrThemeProviderProps = { accent: EAdrAccent.REACT, children: <App /> };
 * ```
 * @since 0.3.0
 */
export interface IAdrThemeProviderProps {
  /** Application ou zone à thémer. */
  children: ReactNode;
  /** Palette d'accent, ignorée si `theme` est fourni. Par défaut : corail. */
  accent?: EAdrAccent | undefined;
  /** Thème déjà créé (par `createAdrTheme` avec des surcharges), prioritaire sur `accent`. */
  theme?: Theme | undefined;
  /**
   * Ajoute le `CssBaseline` de MUI (fond, police, `color-scheme`). Par défaut `true` ; `false`
   * pour un site qui a déjà ses styles globaux (documentation, intégration dans une page).
   */
  cssBaseline?: boolean | undefined;
}

/**
 * Props du fournisseur MUI qui ne sont typées que si le projet active les variables CSS par
 * augmentation de module : `colorSchemeNode: null` empêche MUI d'écrire lui-même l'attribut de
 * mode sur `<html>` (l'application en reste seule maîtresse), `storageManager: null` l'empêche
 * de mémoriser un mode dans `localStorage`.
 */
const PASSIVE_COLOR_SCHEME = { colorSchemeNode: null, storageManager: null } as object;

/**
 * Applique le thème des conventions d'UI adr à une application React MUI.
 *
 * Le mode (clair ou sombre) n'est pas géré par ce composant : il suit l'attribut `data-theme`
 * de `<html>`, que l'application pose avant le premier rendu et modifie avec sa bascule à deux
 * états (voir le skill `adr-ui-design`). Ainsi la page s'affiche directement dans le bon mode,
 * y compris avec un rendu serveur. À placer une seule fois, à la racine de l'application.
 *
 * @param props - Voir {@link IAdrThemeProviderProps}.
 * @returns Les enfants, rendus avec le thème.
 * @example
 * ```tsx
 * <AdrThemeProvider accent={EAdrAccent.REACT}>
 *   <App />
 * </AdrThemeProvider>
 * ```
 * @since 0.3.0
 */
export function AdrThemeProvider({
  children,
  accent,
  theme,
  cssBaseline = true,
}: IAdrThemeProviderProps): ReactElement {
  const resolvedTheme = useMemo(() => theme ?? createAdrTheme({ accent }), [theme, accent]);
  return (
    <ThemeProvider theme={resolvedTheme} defaultMode="light" {...PASSIVE_COLOR_SCHEME}>
      {cssBaseline ? <CssBaseline enableColorScheme /> : null}
      {children}
    </ThemeProvider>
  );
}
