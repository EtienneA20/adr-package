/**
 * Raccourci clavier analysé par `parseShortcut` : une touche et les modificateurs exigés.
 *
 * `mod` désigne la touche de commande du système : Ctrl, ou Cmd sur un clavier Apple. Un
 * raccourci écrit avec `mod` fonctionne donc partout sans le dupliquer.
 *
 * @example
 * ```ts
 * const undo: IShortcut = { key: "z", mod: true, ctrl: false, meta: false, shift: false, alt: false };
 * ```
 * @since 0.8.0
 */
export interface IShortcut {
  /** Touche, en minuscules (`"z"`, `"arrowup"`, `"escape"`, `" "` pour Espace). */
  readonly key: string;
  /** Ctrl ou Cmd (l'un des deux). */
  readonly mod: boolean;
  /** Ctrl exactement. */
  readonly ctrl: boolean;
  /** Cmd (ou touche Windows) exactement. */
  readonly meta: boolean;
  /** Maj. */
  readonly shift: boolean;
  /** Alt (Option sur un clavier Apple). */
  readonly alt: boolean;
}

/** Noms acceptés pour chaque modificateur. */
const MODIFIERS: Readonly<Record<string, "mod" | "ctrl" | "meta" | "shift" | "alt">> = {
  mod: "mod",
  ctrl: "ctrl",
  control: "ctrl",
  meta: "meta",
  cmd: "meta",
  shift: "shift",
  alt: "alt",
  option: "alt",
};

/** Noms courts de touches, ramenés à la valeur de `KeyboardEvent.key` (en minuscules). */
const KEY_ALIASES: Readonly<Record<string, string>> = {
  space: " ",
  esc: "escape",
  del: "delete",
  up: "arrowup",
  down: "arrowdown",
  left: "arrowleft",
  right: "arrowright",
  plus: "+",
};

/**
 * Analyse un raccourci clavier écrit en texte (`"mod+shift+z"`).
 *
 * À utiliser pour déclarer des raccourcis lisibles dans une table de liaisons, puis les
 * comparer aux frappes (`matchShortcut`) ou les afficher (`formatShortcut`). Les modificateurs
 * viennent d'abord, séparés par `+` : `mod` (Ctrl, ou Cmd sur un clavier Apple), `ctrl`,
 * `meta` (ou `cmd`), `shift`, `alt` (ou `option`) ; le dernier élément est la touche, telle que
 * `KeyboardEvent.key` la nomme (`z`, `arrowup`, `escape`, `delete`, `f2`), avec les alias
 * `space`, `esc`, `del`, `up`, `down`, `left`, `right` et `plus`. La casse est ignorée, et `+`
 * seul ou en dernier (`"mod++"`) désigne la touche `+`.
 *
 * @param combo - Raccourci, par exemple `"mod+z"`, `"shift+arrowup"` ou `"escape"`.
 * @returns Le raccourci analysé.
 * @throws {@link RangeError} Si le raccourci est vide, n'a pas de touche ou contient un
 * modificateur inconnu.
 * @example
 * ```ts
 * parseShortcut("mod+shift+z"); // { key: "z", mod: true, ctrl: false, meta: false, shift: true, alt: false }
 * parseShortcut("Esc").key; // "escape"
 * parseShortcut("mod++").key; // "+"
 * ```
 * @since 0.8.0
 */
export function parseShortcut(combo: string): IShortcut {
  const lower = combo.trim().toLowerCase();
  const rawKey = lower.endsWith("+") ? "+" : (lower.split("+").at(-1) ?? "");
  const prefix = lower.slice(0, lower.length - rawKey.length);
  const names = prefix === "" ? [] : prefix.slice(0, -1).split("+");
  if (rawKey === "" || (prefix !== "" && !prefix.endsWith("+"))) {
    throw new RangeError(`Raccourci clavier invalide : « ${combo} » (touche absente).`);
  }
  const flags = { mod: false, ctrl: false, meta: false, shift: false, alt: false };
  for (const name of names) {
    const modifier = MODIFIERS[name.trim()];
    if (modifier === undefined) {
      throw new RangeError(
        `Raccourci clavier invalide : « ${combo} » (modificateur inconnu « ${name} » ; attendus : mod, ctrl, meta, shift, alt).`,
      );
    }
    flags[modifier] = true;
  }
  return { key: KEY_ALIASES[rawKey] ?? rawKey, ...flags };
}
