import {
  type FilterNode,
  type FilterScalar,
  type IFilterCondition,
  type IResolvedField,
  isFilterCondition,
} from "@etiennea20/adr-misc/contract";

/**
 * Condition en cours d'édition : valeurs sous forme de texte, comme dans les champs.
 *
 * @internal
 */
export interface IConditionDraft {
  /** Identifiant stable de la ligne d'édition. */
  id: number;
  /** Champ filtré. */
  field: string;
  /** Opérateur. */
  op: IFilterCondition["op"];
  /** Valeur saisie (liste séparée par des virgules pour `in` et `nin`). */
  value: string;
  /** Seconde borne (`between`). */
  value2: string;
}

/**
 * Texte d'une valeur scalaire de filtre.
 *
 * @param value - Valeur.
 * @returns Le texte.
 */
function scalarText(value: unknown): string {
  return typeof value === "string" || typeof value === "number" || typeof value === "boolean"
    ? String(value)
    : "";
}

/**
 * Nœuds d'un filtre simple : la condition seule, ou les membres d'un `and`.
 *
 * @param filter - Filtre.
 * @returns Les nœuds, ou `null` pour un autre arbre.
 */
function conditionsOf(filter: FilterNode): readonly FilterNode[] | null {
  if (isFilterCondition(filter)) return [filter];
  return "and" in filter ? filter.and : null;
}

/**
 * Lignes d'édition d'un filtre simple (une condition, ou un `and` de conditions) ; `null` pour
 * un filtre avancé (`or`, `not`, groupes imbriqués) que le panneau ne sait pas éditer.
 *
 * @param filter - Filtre courant.
 * @returns Les lignes, ou `null`.
 * @internal
 */
export function toDrafts(filter: FilterNode | undefined): IConditionDraft[] | null {
  if (!filter) return [];
  const nodes = conditionsOf(filter);
  if (!nodes?.every(isFilterCondition)) return null;
  return nodes.map((condition, id) => {
    const values = Array.isArray(condition.value)
      ? (condition.value as unknown[])
      : [condition.value];
    const isBetween = condition.op === "between";
    return {
      id,
      field: condition.field,
      op: condition.op,
      value: isBetween ? scalarText(values[0]) : values.map(scalarText).join(", "),
      value2: isBetween ? scalarText(values[1]) : "",
    };
  });
}

/**
 * Valeur typée d'un texte saisi, selon le type du champ.
 *
 * @param text - Texte saisi.
 * @param field - Champ filtré.
 * @returns La valeur, ou `undefined` si elle est vide ou illisible.
 */
function parseScalar(text: string, field: IResolvedField): FilterScalar | undefined {
  const trimmed = text.trim();
  if (trimmed === "") return undefined;
  if (field.type === "boolean") return trimmed === "true";
  if (field.type !== "number") return trimmed;
  const number = Number(trimmed.replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(number) ? number : undefined;
}

/**
 * Valeur d'une condition éditée, selon l'opérateur.
 *
 * @param draft - Ligne d'édition.
 * @param field - Champ filtré.
 * @returns La valeur, ou `undefined` si la saisie est incomplète.
 */
function draftValue(
  draft: IConditionDraft,
  field: IResolvedField,
): IFilterCondition["value"] | undefined {
  if (draft.op === "isNull") return draft.value !== "false";
  if (draft.op === "between") {
    const bounds = [parseScalar(draft.value, field), parseScalar(draft.value2, field)];
    return bounds.every((bound) => bound !== undefined) ? bounds : undefined;
  }
  if (draft.op === "in" || draft.op === "nin") {
    const items = draft.value.split(",").map((item) => parseScalar(item, field));
    const kept = items.filter((item): item is FilterScalar => item !== undefined);
    return kept.length > 0 ? kept : undefined;
  }
  return parseScalar(draft.value, field);
}

/**
 * Filtre du contrat de liste à partir des lignes d'édition : lignes incomplètes ignorées, une
 * condition seule telle quelle, plusieurs combinées par `and`, aucune : pas de filtre.
 *
 * @param drafts - Lignes d'édition.
 * @param fields - Champs filtrables, par nom.
 * @returns Le filtre, ou `undefined`.
 * @internal
 */
export function fromDrafts(
  drafts: readonly IConditionDraft[],
  fields: ReadonlyMap<string, IResolvedField>,
): FilterNode | undefined {
  const conditions = drafts.flatMap((draft): IFilterCondition[] => {
    const field = fields.get(draft.field);
    const value = field ? draftValue(draft, field) : undefined;
    return value === undefined ? [] : [{ field: draft.field, op: draft.op, value }];
  });
  if (conditions.length === 0) return undefined;
  return conditions.length === 1 ? conditions[0] : { and: conditions };
}
