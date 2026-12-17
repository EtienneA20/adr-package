/** Couleur `#rgb` ou `#rrggbb`, sans tenir compte de la casse. */
const HEX_COLOR = /^#(?:[\da-f]{3}|[\da-f]{6})$/i;

/**
 * Indique si un texte est une couleur hexadécimale `#rgb` ou `#rrggbb`.
 *
 * @param text - Texte.
 * @returns `true` pour une couleur acceptée.
 * @internal
 */
export function isHexColor(text: string): boolean {
  return HEX_COLOR.test(text);
}

/**
 * Composantes sRGB d'une couleur hexadécimale, dans [0, 1].
 *
 * @param text - Couleur `#rgb` ou `#rrggbb`, déjà contrôlée par {@link isHexColor}.
 * @returns Rouge, vert, bleu.
 * @internal
 */
export function parseHexColor(text: string): readonly [number, number, number] {
  const digits =
    text.length === 4
      ? text
          .slice(1)
          .split("")
          .map((digit) => digit + digit)
          .join("")
      : text.slice(1);
  return [0, 2, 4].map((start) => parseInt(digits.slice(start, start + 2), 16) / 255) as [
    number,
    number,
    number,
  ];
}

/**
 * Couleur hexadécimale `#rrggbb` de composantes sRGB (bornées à [0, 1], arrondies à l'octet).
 *
 * @param rgb - Rouge, vert, bleu.
 * @returns La couleur, en minuscules.
 * @internal
 */
export function formatHexColor(rgb: readonly [number, number, number]): string {
  return `#${rgb
    .map((value) =>
      Math.round(Math.min(1, Math.max(0, value)) * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

/**
 * Composante sRGB vers linéaire (courbe exacte d'IEC 61966-2-1) : les mélanges de couleurs
 * (teinte) se calculent en lumière linéaire, sans quoi les teintes foncent trop.
 *
 * @param value - Composante sRGB, dans [0, 1].
 * @returns La composante linéaire.
 * @internal
 */
export function srgbToLinear(value: number): number {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

/**
 * Composante linéaire vers sRGB, inverse de {@link srgbToLinear}.
 *
 * @param value - Composante linéaire, dans [0, 1].
 * @returns La composante sRGB.
 * @internal
 */
export function linearToSrgb(value: number): number {
  return value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055;
}
