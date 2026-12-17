import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { IMaterialCatalog, IMaterialQuery, IMaterialSummary } from "../../material";

/** Délai par défaut avant d'interroger le catalogue après un changement de requête (ms). */
const DEFAULT_DEBOUNCE_MS = 250;

/**
 * Options de {@link useMaterialCatalog}.
 *
 * @example
 * ```ts
 * const options: IUseMaterialCatalogOptions = { debounceMs: 400 };
 * ```
 * @since 0.1.0
 */
export interface IUseMaterialCatalogOptions {
  /** Délai avant d'envoyer une requête modifiée, en ms (défaut 250). */
  readonly debounceMs?: number;
}

/**
 * État d'un catalogue de matériaux interrogé par {@link useMaterialCatalog}.
 *
 * @example
 * ```ts
 * const { items, total, loading, error, reload }: IUseMaterialCatalogResult =
 *   useMaterialCatalog(catalog, { text: "noyer" });
 * ```
 * @since 0.1.0
 */
export interface IUseMaterialCatalogResult {
  /** Matériaux de la dernière page reçue (gardés pendant le chargement suivant). */
  readonly items: readonly IMaterialSummary[];
  /** Nombre total de matériaux qui répondent à la requête. */
  readonly total: number;
  /** Une requête est en attente ou en cours. */
  readonly loading: boolean;
  /** Erreur de la dernière requête, absente pendant un chargement. */
  readonly error?: Error;
  /** Interroge de nouveau le catalogue avec la même requête. */
  reload(): void;
}

/** Dernière réponse reçue et requête qui l'a produite. */
interface ICatalogResult {
  readonly items: readonly IMaterialSummary[];
  readonly total: number;
  readonly error?: Error;
  readonly request?: object;
}

/**
 * Convertit une raison de rejet en `Error`.
 *
 * @param error - Raison.
 * @returns L'erreur.
 */
function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

/**
 * Interroge un catalogue de matériaux (`IMaterialCatalog.list`) et suit la réponse. Le premier
 * chargement part tout de suite ; ensuite, une requête modifiée (saisie d'une recherche)
 * n'est envoyée qu'après `debounceMs` sans autre changement, et la réponse d'une requête
 * dépassée est ignorée. La requête est comparée par sa valeur : un objet recréé à chaque rendu
 * ne relance rien.
 *
 * À utiliser pour afficher un catalogue (grille de vignettes, recherche, pagination) ; charger
 * ensuite le matériau choisi par `catalog.load(id)`.
 *
 * @param catalog - Catalogue (mémoïsé par l'application : un nouveau catalogue relance la
 * requête).
 * @param query - Recherche, étiquettes et pagination.
 * @param options - `debounceMs` : délai avant d'envoyer une requête modifiée (défaut 250).
 * @returns L'état du catalogue.
 * @example
 * ```tsx
 * const [text, setText] = useState("");
 * const { items, loading } = useMaterialCatalog(catalog, { text, limit: 24 });
 * ```
 * @since 0.1.0
 */
export function useMaterialCatalog(
  catalog: IMaterialCatalog,
  query: IMaterialQuery = {},
  options: IUseMaterialCatalogOptions = {},
): IUseMaterialCatalogResult {
  const { debounceMs = DEFAULT_DEBOUNCE_MS } = options;
  const queryKey = JSON.stringify(query);
  const [version, setVersion] = useState(0);
  const request = useMemo(
    () => ({ catalog, queryKey, debounceMs, version }),
    [catalog, queryKey, debounceMs, version],
  );
  const [result, setResult] = useState<ICatalogResult>({ items: [], total: 0 });
  const started = useRef(false);
  useEffect(() => {
    let current = true;
    const delay = started.current ? request.debounceMs : 0;
    started.current = true;
    const timer = setTimeout(() => {
      request.catalog.list(JSON.parse(request.queryKey) as IMaterialQuery).then(
        (page) => {
          if (current) setResult({ items: page.items, total: page.total, request });
        },
        (error: unknown) => {
          if (current) setResult((previous) => ({ ...previous, error: toError(error), request }));
        },
      );
    }, delay);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [request]);
  const reload = useCallback(() => {
    setVersion((previous) => previous + 1);
  }, []);
  const loading = result.request !== request;
  return {
    items: result.items,
    total: result.total,
    loading,
    ...(result.error && !loading ? { error: result.error } : {}),
    reload,
  };
}
