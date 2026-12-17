import { type IShortcut, parseShortcut } from "../parse-shortcut";

/**
 * Touche pressée, réduite à ce que compare `matchShortcut` : un `KeyboardEvent` du navigateur
 * convient tel quel.
 *
 * @example
 * ```ts
 * const stroke: IKeyStroke = { key: "z", ctrlKey: true, metaKey: false, shiftKey: false, altKey: false };
 * ```
 * @since 0.8.0
 */
export interface IKeyStroke {
  /** Touche (`KeyboardEvent.key`). */
  readonly key: string;
  /**
   * Touche physique (`KeyboardEvent.code`, par exemple `"KeyZ"`), facultative : elle sert quand
   * Alt change le caractère produit (Option+Z donne « Ω » sur un Mac).
   */
  readonly code?: string;
  /** Ctrl enfoncée. */
  readonly ctrlKey: boolean;
  /** Cmd (ou touche Windows) enfoncée. */
  readonly metaKey: boolean;
  /** Maj enfoncée. */
  readonly shiftKey: boolean;
  /** Alt (Option) enfoncée. */
  readonly altKey: boolean;
}

/**
 * Vrai si Maj compte pour cette touche : lettres et touches nommées (`tab`, `arrowup`). Pour
 * les autres caractères, Maj fait partie de la frappe selon la disposition du clavier (`+` ou
 * `?` demandent Maj sur certains claviers) : elle n'est pas comparée.
 *
 * @param key - Touche, en minuscules.
 * @returns Vrai si Maj est comparée.
 */
function shiftMatters(key: string): boolean {
  return key.length > 1 || key.toUpperCase() !== key;
}

/**
 * Caractère de la touche physique (`KeyZ` → `z`, `Digit5` → `5`), pour une lettre ou un
 * chiffre seulement.
 *
 * @param code - `KeyboardEvent.code`.
 * @returns Le caractère, ou `undefined`.
 */
function physicalKey(code: string | undefined): string | undefined {
  const match = code === undefined ? null : /^(?:Key([A-Z])|Digit(\d))$/.exec(code);
  return match ? (match[1] ?? match[2] ?? "").toLowerCase() : undefined;
}

/**
 * Vrai si les touches Ctrl et Cmd pressées correspondent à celles du raccourci.
 *
 * @param shortcut - Raccourci.
 * @param stroke - Touche pressée.
 * @returns Vrai si elles correspondent.
 */
function commandMatches(shortcut: IShortcut, stroke: IKeyStroke): boolean {
  if (shortcut.mod) {
    return (
      (stroke.ctrlKey || stroke.metaKey) &&
      (!shortcut.ctrl || stroke.ctrlKey) &&
      (!shortcut.meta || stroke.metaKey)
    );
  }
  return stroke.ctrlKey === shortcut.ctrl && stroke.metaKey === shortcut.meta;
}

/**
 * Vrai si une touche pressée correspond à un raccourci.
 *
 * À utiliser dans un gestionnaire `keydown` pour reconnaître un raccourci (voir aussi
 * `findShortcut` pour une table de plusieurs actions). `mod` accepte Ctrl ou Cmd ; un raccourci
 * sans Ctrl ni Cmd refuse une frappe qui en comporte. Maj n'est comparée que pour les lettres
 * et les touches nommées. Quand Alt change le caractère produit (Mac), la touche physique
 * (`code`) est aussi essayée.
 *
 * @param shortcut - Raccourci, en texte (`"mod+z"`) ou déjà analysé par `parseShortcut`.
 * @param stroke - Touche pressée (`KeyboardEvent`).
 * @returns Vrai si la frappe correspond.
 * @throws {@link RangeError} Si `shortcut` est un texte invalide (voir `parseShortcut`).
 * @example
 * ```ts
 * window.addEventListener("keydown", (event) => {
 *   if (matchShortcut("mod+s", event)) {
 *     event.preventDefault();
 *     save();
 *   }
 * });
 * ```
 * @since 0.8.0
 */
export function matchShortcut(shortcut: string | IShortcut, stroke: IKeyStroke): boolean {
  const parsed = typeof shortcut === "string" ? parseShortcut(shortcut) : shortcut;
  const key = stroke.key.toLowerCase();
  const sameKey = parsed.key === key || parsed.key === physicalKey(stroke.code);
  return (
    sameKey &&
    commandMatches(parsed, stroke) &&
    parsed.alt === stroke.altKey &&
    (!shiftMatters(parsed.key) || parsed.shift === stroke.shiftKey)
  );
}
