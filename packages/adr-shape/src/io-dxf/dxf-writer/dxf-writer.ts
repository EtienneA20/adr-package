import type { IVec2 } from "../../vector";

/**
 * Décimales des renflements : sans unité, leur arrondi décale l'arc proportionnellement au
 * rayon ; douze décimales le rendent négligeable quelles que soient celles des coordonnées.
 *
 * @internal
 */
export const BULGE_DECIMALS = 12;

/**
 * Écrit un nombre réel DXF : `decimals` décimales au plus, sans zéro final ni notation
 * exponentielle (que certains lecteurs refusent), et sans « -0 ».
 *
 * @param value - Valeur.
 * @param decimals - Décimales (0 à 15).
 * @returns Le texte.
 * @internal
 */
export function formatDxfNumber(value: number, decimals: number): string {
  const text = value.toFixed(decimals);
  const trimmed = text.includes(".") ? text.replace(/\.?0+$/, "") : text;
  return trimmed === "-0" ? "0" : trimmed;
}

/**
 * Écriture d'un fichier DXF ASCII : une suite de paires code de groupe / valeur, une par ligne
 * chacune.
 *
 * @internal
 */
export class DxfWriter {
  private readonly lines: string[] = [];
  private readonly decimals: number;

  /**
   * Crée un écrivain vide.
   *
   * @param decimals - Décimales des nombres réels.
   */
  constructor(decimals: number) {
    this.decimals = decimals;
  }

  /**
   * Ajoute des paires dont la valeur est écrite telle quelle (texte, entier, handle).
   *
   * @param pairs - Paires code / valeur.
   * @returns L'écrivain.
   */
  pairs(...pairs: readonly (readonly [number, number | string])[]): this {
    for (const [code, value] of pairs) this.lines.push(String(code), String(value));
    return this;
  }

  /**
   * Ajoute un nombre réel.
   *
   * @param code - Code de groupe.
   * @param value - Valeur.
   * @returns L'écrivain.
   */
  real(code: number, value: number): this {
    return this.pairs([code, formatDxfNumber(value, this.decimals)]);
  }

  /**
   * Ajoute un renflement (groupe 42), à {@link BULGE_DECIMALS} décimales.
   *
   * @param bulge - Renflement.
   * @returns L'écrivain.
   */
  bulge(bulge: number): this {
    return this.pairs([42, formatDxfNumber(bulge, BULGE_DECIMALS)]);
  }

  /**
   * Ajoute un point 2D du plan XY : codes `code`, `code + 10` et `code + 20` (z nul).
   *
   * @param code - Code de l'abscisse (10, 11…).
   * @param point - Point.
   * @returns L'écrivain.
   */
  point(code: number, point: IVec2): this {
    return this.real(code, point.x)
      .real(code + 10, point.y)
      .pairs([code + 20, 0]);
  }

  /**
   * Texte écrit, terminé par un saut de ligne.
   *
   * @returns Le texte.
   */
  text(): string {
    return `${this.lines.join("\n")}\n`;
  }
}

/**
 * Distributeur de handles DXF (identifiants hexadécimaux des objets, à partir de 1).
 *
 * @internal
 */
export class DxfHandles {
  private next = 1;

  /**
   * Nouveau handle.
   *
   * @returns Le handle, en hexadécimal majuscule.
   */
  create(): string {
    const handle = this.next.toString(16).toUpperCase();
    this.next += 1;
    return handle;
  }

  /**
   * Premier handle libre (`$HANDSEED` de l'en-tête).
   *
   * @returns Le handle.
   */
  seed(): string {
    return this.next.toString(16).toUpperCase();
  }
}
