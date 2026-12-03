import { allowsResource, applicableRules } from "../evaluate-permissions";
import type { IPermissionsDefinition } from "../permission-rule";

/**
 * Action demandée, évaluée par {@link canPerform}.
 *
 * @example
 * ```ts
 * const request: IPermissionRequest = { action: "cancel", resource: "loan", target: loan };
 * ```
 * @since 0.5.0
 */
export interface IPermissionRequest {
  /** Action (`"cancel"`). */
  readonly action: string;
  /** Type de ressource (`"loan"`). */
  readonly resource: string;
  /** Ressource chargée, pour évaluer les conditions `where` ; absente : au moins une ressource. */
  readonly target?: object | undefined;
}

/**
 * Indique si un sujet peut faire une action sur un type de ressource (sans `target` : sur au
 * moins une ressource) ou sur une ressource précise (`target` : ses champs doivent vérifier les
 * conditions `where`). Refus par défaut : sujet sans rôle, rôle inconnu, référence absente.
 *
 * À utiliser côté front pour **masquer** les actions interdites, avec les règles sérialisables
 * reçues du back (`PermissionsService.definition` d'adr-nest) : même résultat que le back pour
 * les mêmes données. Le back reste la seule autorité et revérifie chaque requête.
 *
 * @param definition - Règles par rôle.
 * @param subject - Sujet (utilisateur connecté, avec ses `roles`).
 * @param request - Action, type de ressource et ressource éventuelle.
 * @returns `true` si l'action est permise.
 * @example
 * ```ts
 * canPerform(definition, me, { action: "create", resource: "loan" }); // bouton « Nouveau prêt »
 * canPerform(definition, me, { action: "cancel", resource: "loan", target: loan }); // ce prêt
 * ```
 * @since 0.5.0
 */
export function canPerform(
  definition: IPermissionsDefinition,
  subject: unknown,
  request: IPermissionRequest,
): boolean {
  const rules = applicableRules(definition, subject, request.action, request.resource);
  if (request.target === undefined) return rules.length > 0;
  return allowsResource(rules, subject, request.target);
}
