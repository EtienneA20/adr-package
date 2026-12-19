/** Longueur SVG : nombre et unité (minuscules, vide sans unité). */
interface ISvgLength {
  readonly value: number;
  readonly unit: string;
}

/** Nombre suivi d'une unité facultative. */
const LENGTH = /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*([a-zA-Z]+|%)?$/;

/** Millimètres par unité physique (CSS : 1 in = 25,4 mm = 72 pt = 6 pc = 96 px). */
const MILLIMETERS: ReadonlyMap<string, number> = new Map([
  ["mm", 1],
  ["cm", 10],
  ["q", 0.25],
  ["in", 25.4],
  ["pt", 25.4 / 72],
  ["pc", 25.4 / 6],
]);

/** Pixels CSS (unités utilisateur) par millimètre. */
const PX_PER_MM = 96 / 25.4;

/**
 * Lit une longueur SVG.
 *
 * @param text - Valeur d'attribut, ou `undefined`.
 * @returns La longueur, ou `undefined` si la valeur est absente ou mal formée.
 * @internal
 */
export function parseSvgLength(text: string | undefined): ISvgLength | undefined {
  const match = text === undefined ? null : LENGTH.exec(text.trim());
  if (!match) return undefined;
  const value = Number(match[1]);
  return Number.isFinite(value) ? { value, unit: (match[2] ?? "").toLowerCase() } : undefined;
}

/**
 * Longueur d'un attribut de forme (`x`, `r`, `width`…) en unités utilisateur. Les unités
 * physiques sont converties au taux CSS (96 px par pouce) ; un pourcentage ou une unité
 * relative (`em`) n'a pas de sens sans feuille de style et vaut `fallback`.
 *
 * @param text - Valeur d'attribut.
 * @param fallback - Valeur d'un attribut absent ou non convertible.
 * @returns La longueur.
 * @internal
 */
export function userLength(text: string | undefined, fallback = 0): number {
  const length = parseSvgLength(text);
  if (!length) return fallback;
  if (length.unit === "" || length.unit === "px") return length.value;
  const millimeters = MILLIMETERS.get(length.unit);
  return millimeters === undefined ? fallback : length.value * millimeters * PX_PER_MM;
}

/**
 * Longueur exprimée dans une unité physique, en millimètres.
 *
 * @param length - Longueur.
 * @returns Les millimètres, ou `undefined` pour une longueur sans unité physique.
 * @internal
 */
export function physicalMillimeters(length: ISvgLength | undefined): number | undefined {
  const millimeters = length && MILLIMETERS.get(length.unit);
  return length && millimeters !== undefined ? length.value * millimeters : undefined;
}
