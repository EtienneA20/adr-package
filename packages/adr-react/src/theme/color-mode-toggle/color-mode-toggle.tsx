import { EColorMode } from "@etiennea20/adr-misc";
import { IconButton, type SxProps, type Theme, Tooltip } from "@mui/material";
import type { ReactElement } from "react";

import { MoonIcon, SunIcon } from "../../icons";
import { IconSwap, mergeSx } from "../../mui-shared";
import type { EColorModeStorage } from "../color-mode-storage";
import { useColorMode } from "../use-color-mode";

/**
 * Props de {@link ColorModeToggle}.
 *
 * @example
 * ```tsx
 * const props: IColorModeToggleProps = { initialMode: EColorMode.DARK };
 * ```
 * @since 0.4.0
 */
export interface IColorModeToggleProps {
  /** Où mémoriser le choix. Par défaut : cookie (lisible au rendu serveur). */
  storage?: EColorModeStorage | undefined;
  /** Mode connu au rendu serveur (cookie lu avec `parseColorMode`). Par défaut : clair. */
  initialMode?: EColorMode | undefined;
  /** Nom du bouton en mode clair. Par défaut : « Passer en mode sombre ». */
  darkLabel?: string | undefined;
  /** Nom du bouton en mode sombre. Par défaut : « Passer en mode clair ». */
  lightLabel?: string | undefined;
  /** Styles supplémentaires du bouton. */
  sx?: SxProps<Theme> | undefined;
}

/**
 * Bouton de bascule entre mode clair et mode sombre, à deux états, selon les conventions d'UI
 * adr : icône du mode courant (soleil ou lune) dans un bouton bordé, nom accessible et infobulle
 * qui décrivent l'action, choix posé sur `<html data-theme>` et mémorisé (voir
 * {@link useColorMode}).
 *
 * À placer dans la barre de navigation, sous un `AdrThemeProvider`. Avec un rendu serveur,
 * passer le mode lu dans le cookie (`initialMode`) et le poser aussi sur `<html data-theme>`.
 *
 * @param props - Voir {@link IColorModeToggleProps}.
 * @returns Le bouton de bascule.
 * @example
 * ```tsx
 * // app/layout.tsx (Next.js)
 * const mode = parseColorMode((await cookies()).get(COLOR_MODE_KEY)?.value);
 * <html lang="fr" data-theme={mode}>
 *   …
 *   <ColorModeToggle initialMode={mode} />
 * </html>;
 * ```
 * @since 0.4.0
 */
export function ColorModeToggle({
  storage,
  initialMode,
  darkLabel = "Passer en mode sombre",
  lightLabel = "Passer en mode clair",
  sx,
}: IColorModeToggleProps): ReactElement {
  const { mode, toggle } = useColorMode({ storage, initialMode });
  const isDark = mode === EColorMode.DARK;
  const label = isDark ? lightLabel : darkLabel;
  return (
    <Tooltip title={label}>
      <IconButton
        onClick={toggle}
        aria-label={label}
        sx={mergeSx({ border: 1, borderColor: "divider", color: "text.secondary" }, sx)}
      >
        <IconSwap from={<SunIcon />} to={<MoonIcon />} active={isDark} />
      </IconButton>
    </Tooltip>
  );
}
