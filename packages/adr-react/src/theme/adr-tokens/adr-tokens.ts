import type { EAdrAccent } from "../adr-accent";

/**
 * Mode de couleur des conventions d'UI adr : clair (par défaut) ou sombre, jamais celui du
 * système.
 *
 * @internal
 */
export type AdrColorMode = "light" | "dark";

/**
 * Neutres d'un mode (voir le skill `adr-ui-design`, section « Neutres »).
 *
 * @internal
 */
export interface IAdrNeutrals {
  /** Fond de page. */
  bg: string;
  /** Navbar, cartes, champs. */
  surface: string;
  /** En-têtes de tableau, fonds atténués. */
  muted: string;
  /** Bordures et séparateurs. */
  border: string;
  /** Texte principal. */
  text: string;
  /** Texte secondaire. */
  text2: string;
}

/**
 * Les cinq rôles d'une palette d'accent pour un mode.
 *
 * @internal
 */
export interface IAdrAccentTokens {
  /** Aplat. */
  main: string;
  /** Texte et liens (contraste ≥ 4,5:1 sur le fond). */
  text: string;
  /** Survol d'un aplat. */
  hover: string;
  /** Fond teinté. */
  soft: string;
  /** Texte posé sur l'aplat. */
  contrast: string;
}

/**
 * Neutres des deux modes, recopiés du skill `adr-ui-design` (à modifier ensemble).
 *
 * @internal
 */
export const ADR_NEUTRALS: Readonly<Record<AdrColorMode, IAdrNeutrals>> = {
  light: {
    bg: "#faf6f0",
    surface: "#fffdfa",
    muted: "#f2ece3",
    border: "#e5ddd1",
    text: "#2a241f",
    text2: "#6b6158",
  },
  dark: {
    bg: "#171412",
    surface: "#1f1b18",
    muted: "#28231f",
    border: "#38312b",
    text: "#eee7de",
    text2: "#a99f94",
  },
};

/**
 * Palettes d'accent des deux modes, recopiées du skill `adr-ui-design` (à modifier ensemble).
 *
 * @internal
 */
export const ADR_ACCENTS: Readonly<
  Record<EAdrAccent, Readonly<Record<AdrColorMode, IAdrAccentTokens>>>
> = {
  coral: {
    light: {
      main: "#e8735a",
      text: "#b5452e",
      hover: "#ec8670",
      soft: "#fbe6de",
      contrast: "#2a241f",
    },
    dark: {
      main: "#f08b70",
      text: "#f08b70",
      hover: "#f39c85",
      soft: "#3a2520",
      contrast: "#171412",
    },
  },
  react: {
    light: {
      main: "#2160c4",
      text: "#2160c4",
      hover: "#1c53ab",
      soft: "#e3ecfa",
      contrast: "#fff",
    },
    dark: {
      main: "#7aaef5",
      text: "#7aaef5",
      hover: "#92bdf7",
      soft: "#1d2a3f",
      contrast: "#171412",
    },
  },
  nest: {
    light: {
      main: "#b3242c",
      text: "#b3242c",
      hover: "#9c1f26",
      soft: "#f9e2e1",
      contrast: "#fff",
    },
    dark: {
      main: "#f26d73",
      text: "#f26d73",
      hover: "#f5868b",
      soft: "#3a1e21",
      contrast: "#171412",
    },
  },
  misc: {
    light: {
      main: "#2b7548",
      text: "#2b7548",
      hover: "#24653e",
      soft: "#e2f1e6",
      contrast: "#fff",
    },
    dark: {
      main: "#6cc48e",
      text: "#6cc48e",
      hover: "#85cfa1",
      soft: "#1d3326",
      contrast: "#171412",
    },
  },
  shape: {
    light: {
      main: "#6b3fb0",
      text: "#6b3fb0",
      hover: "#5c3598",
      soft: "#ece4f6",
      contrast: "#fff",
    },
    dark: {
      main: "#b69cf2",
      text: "#b69cf2",
      hover: "#c4aff5",
      soft: "#2a2238",
      contrast: "#171412",
    },
  },
};

/**
 * Polices des conventions d'UI adr.
 *
 * @internal
 */
export const ADR_FONTS = {
  text: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  code: 'ui-monospace, "Cascadia Code", "JetBrains Mono", Menlo, Consolas, monospace',
} as const;
