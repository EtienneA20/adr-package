/**
 * Options d'une navigation demandée à un {@link IUrlAdapter}.
 *
 * @example
 * ```ts
 * adapter.navigate({ page: "2" }, { replace: false } satisfies IUrlNavigateOptions);
 * ```
 * @since 0.4.0
 */
export interface IUrlNavigateOptions {
  /** Remplacer l'entrée de l'historique au lieu d'en ajouter une. */
  replace: boolean;
}

/**
 * Accès aux paramètres d'URL de la page, indépendant du routeur : c'est tout ce dont
 * `useUrlListQuery` a besoin pour relier une liste à l'URL.
 *
 * À obtenir d'un hook adaptateur, appelé dans le composant : `useNextUrlAdapter()`
 * (`@etiennea20/adr-react/next`), `useMemoryUrlAdapter()` (liste sans URL, tests). Pour un autre
 * routeur, écrire un hook qui renvoie cet objet. `params` doit garder la même référence tant
 * que l'URL ne change pas (`useMemo`).
 *
 * @example
 * ```ts
 * function useHashUrlAdapter(): IUrlAdapter {
 *   const hash = useSyncExternalStore(subscribeToHash, () => location.hash.slice(1));
 *   const params = useMemo(() => Object.fromEntries(new URLSearchParams(hash)), [hash]);
 *   return useMemo(() => ({
 *     params,
 *     navigate: (next) => { location.hash = new URLSearchParams(next).toString(); },
 *   }), [params]);
 * }
 * ```
 * @since 0.4.0
 */
export interface IUrlAdapter {
  /** Paramètres d'URL courants, une valeur texte (non encodée) par clé. */
  readonly params: Readonly<Record<string, string>>;
  /**
   * Remplace les paramètres d'URL de la page courante : reçoit les nouveaux paramètres (une
   * valeur texte non encodée par clé) et les options de navigation ({@link IUrlNavigateOptions}).
   */
  readonly navigate: (
    params: Readonly<Record<string, string>>,
    options: IUrlNavigateOptions,
  ) => void;
}
