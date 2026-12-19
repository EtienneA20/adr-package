import { type IKeyStroke, matchShortcut } from "../match-shortcut";

/**
 * Table de liaisons clavier : pour chaque action, un raccourci ou plusieurs (`"mod+z"`).
 *
 * @typeParam TAction - Actions de l'application.
 * @example
 * ```ts
 * const bindings: ShortcutBindings<"undo" | "redo"> = {
 *   undo: "mod+z",
 *   redo: ["mod+shift+z", "mod+y"],
 * };
 * ```
 * @since 0.8.0
 */
export type ShortcutBindings<TAction extends string> = Readonly<
  Record<TAction, string | readonly string[]>
>;

/**
 * Action d'une table de liaisons qui correspond à une touche pressée.
 *
 * À utiliser pour des raccourcis configurables : l'application garde une table d'actions
 * (fusionnable avec les préférences de l'utilisateur) et un seul gestionnaire `keydown`. Les
 * actions sont essayées dans l'ordre de la table, la première qui correspond l'emporte.
 *
 * @typeParam TAction - Actions de l'application.
 * @param bindings - Table des liaisons.
 * @param stroke - Touche pressée (`KeyboardEvent`).
 * @returns L'action, ou `undefined` si aucune ne correspond.
 * @throws {@link RangeError} Si un raccourci de la table est invalide (voir `parseShortcut`).
 * @example
 * ```ts
 * const bindings = { undo: "mod+z", redo: ["mod+shift+z", "mod+y"] } as const;
 * element.addEventListener("keydown", (event) => {
 *   const action = findShortcut(bindings, event); // "undo" | "redo" | undefined
 *   if (action === "undo") history.undo();
 * });
 * ```
 * @since 0.8.0
 */
export function findShortcut<TAction extends string>(
  bindings: ShortcutBindings<TAction>,
  stroke: IKeyStroke,
): TAction | undefined {
  const entries = Object.entries(bindings) as [TAction, string | readonly string[]][];
  return entries.find(([, combos]) =>
    (typeof combos === "string" ? [combos] : combos).some((combo) => matchShortcut(combo, stroke)),
  )?.[0];
}
