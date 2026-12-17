import { type IShortcut, parseShortcut } from "../parse-shortcut";

/**
 * Options de {@link formatShortcut}.
 *
 * @example
 * ```ts
 * const options: IFormatShortcutOptions = { apple: navigator.platform.startsWith("Mac") };
 * ```
 * @since 0.8.0
 */
export interface IFormatShortcutOptions {
  /**
   * Clavier Apple : symboles (⌃ ⌥ ⇧ ⌘) collés, `mod` affiché ⌘. Par défaut `false` : noms
   * français séparés par `+` (« Ctrl+Maj+Z »). Le package ne détecte pas le système (il tourne
   * aussi côté serveur) : l'application le passe.
   */
  readonly apple?: boolean;
}

/** Noms affichés des touches nommées (clé : `KeyboardEvent.key` en minuscules). */
const KEY_NAMES: Readonly<Record<string, string>> = {
  " ": "Espace",
  escape: "Échap",
  enter: "Entrée",
  tab: "Tab",
  delete: "Suppr",
  backspace: "Retour arrière",
  arrowup: "↑",
  arrowdown: "↓",
  arrowleft: "←",
  arrowright: "→",
  home: "Début",
  end: "Fin",
  pageup: "Page préc.",
  pagedown: "Page suiv.",
  insert: "Inser",
};

/**
 * Modificateurs dans l'ordre d'affichage (celui des menus macOS : ⌃ ⌥ ⇧ ⌘). `mod` est Ctrl
 * sur un clavier ordinaire et ⌘ sur un clavier Apple.
 */
const MODIFIER_NAMES: readonly {
  readonly pressed: (shortcut: IShortcut, apple: boolean) => boolean;
  readonly text: string;
  readonly symbol: string;
}[] = [
  {
    pressed: (shortcut, apple) => shortcut.ctrl || (shortcut.mod && !apple),
    text: "Ctrl",
    symbol: "⌃",
  },
  { pressed: (shortcut) => shortcut.alt, text: "Alt", symbol: "⌥" },
  { pressed: (shortcut) => shortcut.shift, text: "Maj", symbol: "⇧" },
  {
    pressed: (shortcut, apple) => shortcut.meta || (shortcut.mod && apple),
    text: "Méta",
    symbol: "⌘",
  },
];

/**
 * Nom affiché d'une touche : nom français d'une touche nommée, sinon la touche en majuscules
 * (`z` → `Z`, `f2` → `F2`).
 *
 * @param key - Touche, en minuscules.
 * @returns Le nom affiché.
 */
function keyName(key: string): string {
  return KEY_NAMES[key] ?? key.toUpperCase();
}

/**
 * Texte d'un raccourci pour l'afficher : infobulle, menu, aide des raccourcis.
 *
 * À utiliser avec la même table que `findShortcut`, pour que l'aide affichée suive les
 * raccourcis réels. Par défaut, noms français séparés par `+`, dans l'ordre Ctrl, Alt, Maj,
 * Méta (« Ctrl+Maj+Z », `mod` affiché Ctrl) ; avec `apple`, symboles collés dans l'ordre des
 * menus macOS, ⌃ ⌥ ⇧ ⌘ (« ⇧⌘Z », `mod` affiché ⌘).
 *
 * @param shortcut - Raccourci, en texte (`"mod+shift+z"`) ou déjà analysé.
 * @param options - Voir {@link IFormatShortcutOptions}.
 * @returns Le texte affiché.
 * @throws {@link RangeError} Si `shortcut` est un texte invalide (voir `parseShortcut`).
 * @example
 * ```ts
 * formatShortcut("mod+shift+z"); // "Ctrl+Maj+Z"
 * formatShortcut("mod+shift+z", { apple: true }); // "⇧⌘Z"
 * formatShortcut("alt+arrowup"); // "Alt+↑"
 * ```
 * @since 0.8.0
 */
export function formatShortcut(
  shortcut: string | IShortcut,
  options: IFormatShortcutOptions = {},
): string {
  const parsed = typeof shortcut === "string" ? parseShortcut(shortcut) : shortcut;
  const apple = options.apple === true;
  const names = MODIFIER_NAMES.filter(({ pressed }) => pressed(parsed, apple)).map(
    ({ text, symbol }) => (apple ? symbol : text),
  );
  return [...names, keyName(parsed.key)].join(apple ? "" : "+");
}
