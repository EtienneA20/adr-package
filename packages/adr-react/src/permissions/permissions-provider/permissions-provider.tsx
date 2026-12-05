import type { IPermissionsDefinition } from "@etiennea20/adr-misc/permissions";
import { createContext, type ReactElement, type ReactNode, useContext, useMemo } from "react";

/**
 * Règles et sujet fournis aux composants par {@link PermissionsProvider}.
 *
 * @example
 * ```ts
 * const value: IPermissionsContext = { definition, subject: { id: "m-1", roles: ["member"] } };
 * ```
 * @since 0.3.0
 */
export interface IPermissionsContext {
  /** Règles par rôle reçues du back (`PermissionsService.definition` d'adr-nest). */
  definition: IPermissionsDefinition;
  /** Utilisateur connecté (avec ses `roles`), ou `null` s'il n'est pas connecté. */
  subject: unknown;
}

const PermissionsContext = createContext<IPermissionsContext | null>(null);

/**
 * Props de {@link PermissionsProvider}.
 *
 * @example
 * ```tsx
 * const props: IPermissionsProviderProps = { definition, subject: me, children: <App /> };
 * ```
 * @since 0.3.0
 */
export interface IPermissionsProviderProps {
  /** Règles par rôle reçues du back. */
  definition: IPermissionsDefinition;
  /** Utilisateur connecté, ou `null`. */
  subject: unknown;
  /** Application ou zone concernée. */
  children: ReactNode;
}

/**
 * Fournit les règles de permission sérialisables du back et l'utilisateur connecté à
 * `useCan` et `Can`, pour masquer les actions interdites.
 *
 * À placer une fois, sous le chargement de la session (par exemple une route `/me` qui renvoie
 * le sujet et `PermissionsService.definition`). Le front ne fait que masquer : le back reste la
 * seule autorité et refuse toute requête interdite (`403 FORBIDDEN`).
 *
 * @param props - Voir {@link IPermissionsProviderProps}.
 * @returns Les enfants, avec les permissions.
 * @example
 * ```tsx
 * const { data } = useQuery(sessionQuery); // { subject, permissions }
 * <PermissionsProvider definition={data.permissions} subject={data.subject}>
 *   <App />
 * </PermissionsProvider>
 * ```
 * @since 0.3.0
 */
export function PermissionsProvider({
  definition,
  subject,
  children,
}: IPermissionsProviderProps): ReactElement {
  const value = useMemo(() => ({ definition, subject }), [definition, subject]);
  return <PermissionsContext.Provider value={value}>{children}</PermissionsContext.Provider>;
}

/**
 * Règles et sujet du {@link PermissionsProvider} englobant.
 *
 * À utiliser pour une vérification que `useCan` ne couvre pas (lister les actions permises).
 * Hors d'un fournisseur, renvoie `null` : les composants doivent alors tout refuser.
 *
 * @returns Les règles et le sujet, ou `null` hors d'un fournisseur.
 * @example
 * ```ts
 * const permissions = usePermissions();
 * const actions = ["read", "cancel"].filter((action) => permissions && canPerform(permissions.definition, permissions.subject, { action, resource: "loan" }));
 * ```
 * @since 0.3.0
 */
export function usePermissions(): IPermissionsContext | null {
  return useContext(PermissionsContext);
}
