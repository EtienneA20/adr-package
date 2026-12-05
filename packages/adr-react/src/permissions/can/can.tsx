import type { ReactElement, ReactNode } from "react";

import { useCan } from "../use-can";

/**
 * Props de {@link Can}.
 *
 * @example
 * ```tsx
 * const props: ICanProps = { action: "create", resource: "loan", children: null };
 * ```
 * @since 0.3.0
 */
export interface ICanProps {
  /** Action (`"cancel"`). */
  action: string;
  /** Type de ressource (`"loan"`). */
  resource: string;
  /** Ressource chargée, pour les règles conditionnelles. */
  target?: object | undefined;
  /** Contenu affiché si l'action est permise. */
  children: ReactNode;
  /** Contenu affiché sinon (message, version en lecture seule). Par défaut : rien. */
  fallback?: ReactNode;
}

/**
 * Affiche son contenu seulement si l'utilisateur connecté peut faire l'action (voir `useCan`),
 * sinon `fallback`.
 *
 * À utiliser autour d'un bouton ou d'un lien d'action. Masquer n'est pas sécuriser : le back
 * reste l'autorité.
 *
 * @param props - Voir {@link ICanProps}.
 * @returns Le contenu ou le contenu de remplacement.
 * @example
 * ```tsx
 * <Can action="cancel" resource="loan" target={loan}>
 *   <Button onClick={cancel}>Annuler le prêt</Button>
 * </Can>
 * ```
 * @since 0.3.0
 */
export function Can({
  action,
  resource,
  target,
  children,
  fallback = null,
}: ICanProps): ReactElement {
  return <>{useCan(action, resource, target) ? children : fallback}</>;
}
