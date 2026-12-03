// Évaluation des règles, identique à celle d'adr-nest (`evaluate-permissions`) : un test de
// parité dans adr-nest joue les mêmes cas sur les deux. Tout ce qui ne peut pas être résolu
// (sujet sans rôles, référence absente du sujet) refuse plutôt qu'il n'accorde.
import type {
  IPermissionRule,
  IPermissionsDefinition,
  PermissionConditionValue,
} from "../permission-rule";

type Scalar = string | number | boolean;

/**
 * Préfixe d'une référence au sujet dans une condition `where` (`"$subject.id"`).
 *
 * @example
 * ```ts
 * const owner = `${SUBJECT_REFERENCE_PREFIX}id`; // "$subject.id"
 * ```
 * @since 0.5.0
 */
export const SUBJECT_REFERENCE_PREFIX = "$subject.";

/**
 * Jokers des règles : l'action `manage` vaut toutes les actions, la ressource `all` toutes les
 * ressources.
 *
 * @example
 * ```ts
 * const admin = { action: PERMISSION_WILDCARDS.action, resource: PERMISSION_WILDCARDS.resource };
 * ```
 * @since 0.5.0
 */
export const PERMISSION_WILDCARDS = { action: "manage", resource: "all" } as const;

/**
 * Valeur d'un chemin pointé dans un objet (propriétés propres seulement).
 *
 * @param source - Objet lu.
 * @param path - Chemin (`library.id`).
 * @returns La valeur, ou `undefined` si un segment manque.
 */
function readPath(source: unknown, path: string): unknown {
  let current = source;
  for (const segment of path.split(".")) {
    if (typeof current !== "object" || current === null || !Object.hasOwn(current, segment)) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[segment];
  }
  return current;
}

/**
 * Indique si une valeur est un texte, un nombre ou un booléen.
 *
 * @param value - Valeur.
 * @returns `true` pour une valeur scalaire.
 */
function isScalar(value: unknown): value is Scalar {
  return typeof value === "string" || typeof value === "number" || typeof value === "boolean";
}

/**
 * `Array.isArray` qui réduit aussi les tableaux en lecture seule.
 *
 * @param value - Valeur ou liste.
 * @returns `true` pour une liste.
 */
function isList<T>(value: T | readonly T[]): value is readonly T[] {
  return Array.isArray(value);
}

/**
 * Noms d'une action ou d'une ressource (texte seul ou liste).
 *
 * @param value - Nom ou liste de noms.
 * @returns La liste.
 */
function names(value: string | readonly string[]): readonly string[] {
  return isList(value) ? value : [value];
}

/**
 * Rôles du sujet (textes de `roles`, aucun si absent).
 *
 * @param subject - Sujet.
 * @returns Les rôles.
 */
function subjectRoles(subject: unknown): readonly string[] {
  const roles = readPath(subject, "roles");
  return Array.isArray(roles) ? roles.filter((role) => typeof role === "string") : [];
}

/**
 * Indique si une règle porte sur l'action et la ressource (jokers compris).
 *
 * @param rule - Règle.
 * @param action - Action.
 * @param resource - Ressource.
 * @returns `true` si la règle s'applique, conditions non évaluées.
 */
function ruleCovers(rule: IPermissionRule, action: string, resource: string): boolean {
  const actions = names(rule.action);
  const resources = names(rule.resource);
  return (
    (actions.includes(action) || actions.includes(PERMISSION_WILDCARDS.action)) &&
    (resources.includes(resource) || resources.includes(PERMISSION_WILDCARDS.resource))
  );
}

/**
 * Règles des rôles du sujet qui portent sur l'action et la ressource (jokers `manage` et `all`
 * compris), conditions `where` non évaluées.
 *
 * À utiliser pour savoir si un sujet a un droit sur au moins une ressource d'un type (afficher
 * le bouton « Nouveau prêt »), avant d'évaluer une ressource précise avec
 * {@link allowsResource}.
 *
 * @param definition - Règles par rôle.
 * @param subject - Sujet (rôles lus dans `roles` ; absent : aucun rôle).
 * @param action - Action.
 * @param resource - Type de ressource.
 * @returns Les règles applicables.
 * @example
 * ```ts
 * applicableRules(definition, { id: "m-1", roles: ["member"] }, "read", "loan").length > 0;
 * ```
 * @since 0.5.0
 */
export function applicableRules(
  definition: IPermissionsDefinition,
  subject: unknown,
  action: string,
  resource: string,
): IPermissionRule[] {
  return subjectRoles(subject)
    .filter((role) => Object.hasOwn(definition.roles, role))
    .flatMap((role) => definition.roles[role] ?? [])
    .filter((rule) => ruleCovers(rule, action, resource));
}

/**
 * Valeur d'une référence au sujet, ou la valeur fixe elle-même.
 *
 * @param value - Valeur de la condition.
 * @param subject - Sujet.
 * @returns La valeur résolue.
 */
function resolveItem(value: Scalar, subject: unknown): unknown {
  return typeof value === "string" && value.startsWith(SUBJECT_REFERENCE_PREFIX)
    ? readPath(subject, value.slice(SUBJECT_REFERENCE_PREFIX.length))
    : value;
}

/**
 * Valeur résolue d'une condition ; `undefined` si elle est impossible à résoudre (la règle ne
 * s'applique alors pas).
 *
 * @param value - Valeur de la condition.
 * @param subject - Sujet.
 * @returns La valeur, ou `undefined`.
 */
function resolveValue(
  value: PermissionConditionValue,
  subject: unknown,
): Scalar | readonly Scalar[] | undefined {
  if (!isList(value)) {
    const resolved = resolveItem(value, subject);
    if (isScalar(resolved)) return resolved;
    return Array.isArray(resolved) && resolved.every(isScalar) ? resolved : undefined;
  }
  // Liste : les références absentes du sujet sont ignorées (moins de droits, jamais plus).
  return value.map((item) => resolveItem(item, subject)).filter(isScalar);
}

/**
 * Indique si toutes les conditions d'une règle sont vérifiées par la ressource.
 *
 * @param rule - Règle.
 * @param subject - Sujet.
 * @param target - Ressource.
 * @returns `true` si la règle autorise la ressource.
 */
function ruleAllows(rule: IPermissionRule, subject: unknown, target: object): boolean {
  return Object.entries(rule.where ?? {}).every(([path, value]) => {
    const resolved = resolveValue(value, subject);
    const field = readPath(target, path);
    if (resolved === undefined || !isScalar(field)) return false;
    return isList(resolved) ? resolved.includes(field) : resolved === field;
  });
}

/**
 * Indique si l'une des règles autorise l'action sur cette ressource : toutes ses conditions
 * sont vérifiées par les champs de la ressource (égalité stricte, appartenance), références
 * `$subject.…` résolues dans le sujet.
 *
 * À utiliser après {@link applicableRules} pour une ressource chargée (masquer « Annuler » sur
 * le prêt d'un autre adhérent). Le back reste l'autorité : il revérifie à chaque requête.
 *
 * @param rules - Règles applicables.
 * @param subject - Sujet (références `$subject.…`).
 * @param target - Ressource chargée.
 * @returns `true` si une règle s'applique.
 * @example
 * ```ts
 * allowsResource(rules, { id: "m-1", roles: ["member"] }, { memberId: "m-1" }); // true
 * ```
 * @since 0.5.0
 */
export function allowsResource(
  rules: readonly IPermissionRule[],
  subject: unknown,
  target: object,
): boolean {
  return rules.some((rule) => ruleAllows(rule, subject, target));
}
