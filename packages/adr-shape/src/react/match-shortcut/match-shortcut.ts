import type { EShortcutAction } from "../shortcut-action";
import type { IShortcutBindings } from "../shortcut-bindings";

/**
 * Touche pressée, réduite à ce que compare `matchShortcut` (sous-ensemble de `KeyboardEvent`).
 *
 * @internal
 */
export interface IKeyStroke {
  /** Touche (`KeyboardEvent.key`). */
  readonly key: string;
  /** Ctrl enfoncée. */
  readonly ctrlKey: boolean;
  /** Cmd (ou Windows) enfoncée. */
  readonly metaKey: boolean;
  /** Maj enfoncée. */
  readonly shiftKey: boolean;
  /** Alt (Option) enfoncée. */
  readonly altKey: boolean;
}

/** Combinaison analysée. */
interface ICombo {
  /** Touche, en minuscules. */
  readonly key: string;
  /** `mod` demandé. */
  readonly mod: boolean;
  /** `shift` demandé. */
  readonly shift: boolean;
  /** `alt` demandé. */
  readonly alt: boolean;
}

/**
 * Analyse une combinaison (`mod+shift+z`) ; le dernier élément est la touche, ce qui permet
 * d'écrire `+` seul ou `mod++`.
 *
 * @param combo - Combinaison.
 * @returns La combinaison analysée.
 */
function parseCombo(combo: string): ICombo {
  const lower = combo.toLowerCase();
  const key = lower.endsWith("+") ? "+" : (lower.split("+").at(-1) ?? "");
  const modifiers = new Set(lower.slice(0, lower.length - key.length).split("+"));
  return {
    key,
    mod: modifiers.has("mod"),
    shift: modifiers.has("shift"),
    alt: modifiers.has("alt"),
  };
}

/**
 * Vrai si Maj compte pour cette touche : lettres et touches nommées (`tab`, `arrowup`), pas
 * les autres caractères dont Maj fait partie de la frappe selon le clavier.
 *
 * @param key - Touche, en minuscules.
 * @returns Vrai si Maj est comparée.
 */
function shiftMatters(key: string): boolean {
  return key.length > 1 || key.toUpperCase() !== key;
}

/**
 * Vrai si la touche correspond à la combinaison.
 *
 * @param combo - Combinaison analysée.
 * @param stroke - Touche pressée.
 * @returns Vrai si elles correspondent.
 */
function matches(combo: ICombo, stroke: IKeyStroke): boolean {
  const key = stroke.key.toLowerCase();
  return (
    combo.key === key &&
    combo.mod === (stroke.ctrlKey || stroke.metaKey) &&
    combo.alt === stroke.altKey &&
    (!shiftMatters(key) || combo.shift === stroke.shiftKey)
  );
}

/**
 * Action liée à une touche pressée (la première dans l'ordre des liaisons).
 *
 * @param bindings - Liaisons.
 * @param stroke - Touche pressée.
 * @returns L'action, ou `undefined` si aucune ne correspond.
 * @internal
 */
export function matchShortcut(
  bindings: IShortcutBindings,
  stroke: IKeyStroke,
): EShortcutAction | undefined {
  const entries = Object.entries(bindings) as [EShortcutAction, readonly string[]][];
  return entries.find(([, combos]) =>
    combos.some((combo) => matches(parseCombo(combo), stroke)),
  )?.[0];
}
