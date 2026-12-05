import type { ReactElement, ReactNode } from "react";

import { ApiErrorAlert } from "../api-error-alert";
import { EmptyState } from "../empty-state";
import { type ILoadingStateProps, LoadingState } from "../loading-state";

/**
 * Props de {@link AsyncContent}.
 *
 * @example
 * ```tsx
 * const props: IAsyncContentProps = { loading: true, error: null, children: null };
 * ```
 * @since 0.3.0
 */
export interface IAsyncContentProps {
  /** Premier chargement en cours (`isPending` de TanStack Query). */
  loading: boolean;
  /** Erreur du chargement (`error` de TanStack Query), `null` sans erreur. */
  error: unknown;
  /** Contenu chargé est vide : affiche l'état vide. Par défaut `false`. */
  empty?: boolean | undefined;
  /** Titre de l'état vide. Par défaut : « Aucun élément ». */
  emptyTitle?: ReactNode;
  /** Explication de l'état vide. */
  emptyDescription?: ReactNode;
  /** Action de l'état vide (bouton de création). */
  emptyAction?: ReactNode;
  /** Titre de l'alerte d'erreur (« Impossible de charger les livres »). */
  errorTitle?: string | undefined;
  /** Nouvel essai proposé dans l'alerte d'erreur (`refetch`). */
  onRetry?: (() => void) | undefined;
  /** Forme du squelette de chargement. Par défaut : `list`. */
  loadingVariant?: ILoadingStateProps["variant"];
  /** Contenu affiché une fois chargé. */
  children: ReactNode;
}

/**
 * Enchaîne les états d'un contenu chargé : squelette pendant le premier chargement, alerte
 * d'erreur (format d'erreur d'API, référence copiable, nouvel essai), état vide, puis contenu.
 *
 * À utiliser autour de toute donnée asynchrone (TanStack Query ou autre) pour ne pas réécrire
 * les mêmes conditions dans chaque page. L'erreur l'emporte sur le chargement.
 *
 * @param props - Voir {@link IAsyncContentProps}.
 * @returns L'état courant.
 * @example
 * ```tsx
 * const { data, isPending, error, refetch } = useQuery(booksQuery);
 * <AsyncContent loading={isPending} error={error} empty={data?.items.length === 0} onRetry={() => void refetch()}>
 *   <BookList books={data?.items ?? []} />
 * </AsyncContent>
 * ```
 * @since 0.3.0
 */
export function AsyncContent(props: IAsyncContentProps): ReactElement {
  if (props.error !== null && props.error !== undefined) {
    return <ApiErrorAlert error={props.error} title={props.errorTitle} onRetry={props.onRetry} />;
  }
  if (props.loading) return <LoadingState variant={props.loadingVariant} />;
  if (props.empty === true) {
    return (
      <EmptyState
        title={props.emptyTitle ?? "Aucun élément"}
        description={props.emptyDescription}
        action={props.emptyAction}
      />
    );
  }
  return <>{props.children}</>;
}
