import { canPerform } from "@etiennea20/adr-misc/permissions";

import { usePermissions } from "../permissions-provider";

/**
 * Indique si l'utilisateur connecté peut faire une action, avec les règles du back et le même
 * évaluateur que lui (`canPerform` d'adr-misc) : sur au moins une ressource du type, ou sur la
 * ressource `target` (conditions `where`, références `$subject.…`).
 *
 * À utiliser pour masquer ou désactiver une action interdite. Refus par défaut : hors d'un
 * `PermissionsProvider`, sans utilisateur, ou en cas de doute. Le back revérifie toujours.
 *
 * @param action - Action (`"cancel"`).
 * @param resource - Type de ressource (`"loan"`).
 * @param target - Ressource chargée, pour les règles conditionnelles.
 * @returns `true` si l'action est permise.
 * @example
 * ```tsx
 * const canCancel = useCan("cancel", "loan", loan);
 * <Button disabled={!canCancel}>Annuler le prêt</Button>
 * ```
 * @since 0.3.0
 */
export function useCan(action: string, resource: string, target?: object): boolean {
  const permissions = usePermissions();
  if (!permissions) return false;
  return canPerform(permissions.definition, permissions.subject, { action, resource, target });
}
