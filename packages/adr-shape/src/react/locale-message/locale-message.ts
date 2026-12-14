import type { IEditorLocale } from "../editor-locale";

/**
 * Remplit un gabarit de la locale : `{nom}` devient la valeur du même nom ; un nom inconnu est
 * laissé tel quel.
 *
 * @param template - Gabarit.
 * @param values - Valeurs.
 * @returns Le message.
 * @internal
 */
export function fillTemplate(
  template: string,
  values: Readonly<Record<string, string | number>>,
): string {
  return template.replaceAll(/\{(\w+)\}/g, (match, name: string) =>
    name in values ? String(values[name]) : match,
  );
}

/**
 * Message annoncé pour une sélection de `count` éléments.
 *
 * @param locale - Locale.
 * @param count - Nombre d'éléments.
 * @returns Le message.
 * @internal
 */
export function selectionMessage(locale: IEditorLocale, count: number): string {
  if (count === 0) return locale.announce.selectionNone;
  if (count === 1) return locale.announce.selectionOne;
  return fillTemplate(locale.announce.selectionMany, { count });
}

/**
 * Message annoncé pour une annulation ou un rétablissement.
 *
 * @param locale - Locale.
 * @param kind - Annulation ou rétablissement.
 * @param label - Libellé de l'entrée d'historique, s'il existe.
 * @returns Le message.
 * @internal
 */
export function historyMessage(
  locale: IEditorLocale,
  kind: "undo" | "redo",
  label: string | undefined,
): string {
  const { announce } = locale;
  if (label === undefined) return kind === "undo" ? announce.undoUnlabeled : announce.redoUnlabeled;
  return fillTemplate(kind === "undo" ? announce.undo : announce.redo, { label });
}
