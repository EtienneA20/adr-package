import { useEffect, useMemo, useState } from "react";

import type { IShapeDocument } from "../../document";
import {
  meshDocument,
  type IDocumentMesh,
  type IMeshOptions,
  type IMeshWorkerClient,
} from "../../mesh";

/** Délai par défaut avant de remailler un document modifié (ms). */
const DEFAULT_DEBOUNCE_MS = 150;

/**
 * Options de {@link useDocumentMesh}.
 *
 * @example
 * ```tsx
 * const options: IUseDocumentMeshOptions = { meshOptions: { tolerance: 0.2 }, debounceMs: 300 };
 * ```
 * @since 0.1.0
 */
export interface IUseDocumentMeshOptions {
  /** Réglages du maillage (comparés par valeur : un objet recréé à chaque rendu convient). */
  readonly meshOptions?: IMeshOptions;
  /** Client d'un worker de maillage ; sans lui, le maillage se fait sur le fil principal. */
  readonly worker?: IMeshWorkerClient;
  /** Délai avant de remailler un document modifié (ms, défaut 150). */
  readonly debounceMs?: number;
}

/**
 * Résultat de {@link useDocumentMesh}.
 *
 * @example
 * ```tsx
 * const { mesh, pending, error }: IUseDocumentMeshResult = useDocumentMesh(document);
 * ```
 * @since 0.1.0
 */
export interface IUseDocumentMeshResult {
  /** Dernier maillage obtenu (gardé pendant le calcul suivant ou après une erreur). */
  readonly mesh?: IDocumentMesh;
  /** Un maillage est en attente ou en cours. */
  readonly pending: boolean;
  /** Erreur du dernier calcul (réglage invalide…) ; absente pendant le calcul suivant. */
  readonly error?: Error;
}

/** Dernier calcul terminé : son maillage ou son erreur, et la requête qu'il servait. */
interface IMeshResult {
  /** Dernier maillage réussi. */
  readonly mesh?: IDocumentMesh;
  /** Erreur du dernier calcul, s'il a échoué. */
  readonly error?: Error;
  /** Requête du dernier calcul terminé. */
  readonly request?: object;
}

/**
 * Convertit une valeur levée en erreur.
 *
 * @param error - Valeur levée.
 * @returns L'erreur.
 */
function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

/**
 * Maille un document et le remaille quand il change, après un délai (les gestes d'édition
 * rapides ne déclenchent qu'un calcul) : dans un Web Worker si un client est fourni, sinon sur
 * le fil principal. Un résultat devenu obsolète (document modifié entre-temps) est ignoré.
 *
 * À utiliser pour un aperçu 3D personnalisé ; `ShapeViewer` s'en sert.
 *
 * @param document - Document à mailler.
 * @param options - Réglages, worker et délai.
 * @returns Le dernier maillage, l'état du calcul et sa dernière erreur.
 * @example
 * ```tsx
 * const { mesh, pending } = useDocumentMesh(document, { worker: client });
 * const volume = mesh ? analyzeMesh(mergeDocumentMesh(mesh)).volume : undefined;
 * ```
 * @since 0.1.0
 */
export function useDocumentMesh(
  document: IShapeDocument,
  options: IUseDocumentMeshOptions = {},
): IUseDocumentMeshResult {
  const { worker, debounceMs = DEFAULT_DEBOUNCE_MS } = options;
  // Les réglages sont des données : leur valeur, et non leur identité, relance le calcul.
  const optionsKey = JSON.stringify(options.meshOptions ?? {});
  const request = useMemo(
    () => ({ document, worker, debounceMs, optionsKey }),
    [document, worker, debounceMs, optionsKey],
  );
  const [result, setResult] = useState<IMeshResult>({});
  useEffect(() => {
    let current = true;
    const meshOptions = JSON.parse(request.optionsKey) as IMeshOptions;
    const timer = setTimeout(() => {
      const compute = request.worker
        ? request.worker.meshDocument(request.document, meshOptions)
        : Promise.resolve().then(() => meshDocument(request.document, meshOptions));
      compute.then(
        (mesh) => {
          if (current) setResult({ mesh, request });
        },
        (error: unknown) => {
          if (current) setResult((previous) => ({ ...previous, error: toError(error), request }));
        },
      );
    }, request.debounceMs);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [request]);
  const pending = result.request !== request;
  return {
    pending,
    ...(result.mesh ? { mesh: result.mesh } : {}),
    ...(result.error && !pending ? { error: result.error } : {}),
  };
}
