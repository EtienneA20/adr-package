import type { IShapeDocument } from "../../document";
import type { IMeshOptions } from "../../mesh-build";
import type { IDocumentMesh } from "../../mesh-data";
import type { IMeshWorkerPort } from "../mesh-worker-port";
import { MESH_REQUEST, isMeshResponse, restoreError } from "../mesh-worker-protocol";

/**
 * Client d'un worker de maillage, créé par `createMeshWorkerClient`.
 *
 * @example
 * ```ts
 * const client: IMeshWorkerClient = createMeshWorkerClient(worker);
 * const mesh = await client.meshDocument(document);
 * client.dispose();
 * ```
 * @since 0.1.0
 */
export interface IMeshWorkerClient {
  /**
   * Maille un document dans le worker ; même résultat et mêmes erreurs que `meshDocument`.
   * Rejetée si le client est fermé.
   */
  meshDocument(document: IShapeDocument, options?: IMeshOptions): Promise<IDocumentMesh>;
  /** Cesse d'écouter le canal et rejette les requêtes en attente (le worker n'est pas arrêté). */
  dispose(): void;
}

/** Requête en attente de sa réponse. */
interface IPending {
  /** Résout la promesse. */
  readonly resolve: (mesh: IDocumentMesh) => void;
  /** Rejette la promesse. */
  readonly reject: (error: Error) => void;
}

/**
 * Erreur d'une requête faite après la fermeture du client, ou en attente à sa fermeture.
 *
 * @returns L'erreur.
 */
function closedError(): Error {
  return new Error("Le client du worker de maillage est fermé.");
}

/**
 * Côté page : client d'un worker qui appelle `exposeMeshWorker`. Chaque requête porte un
 * identifiant, ce qui permet d'en avoir plusieurs en cours ; les maillages reçus sont
 * transférés sans copie.
 *
 * À utiliser pour mailler un document en cours d'édition sans figer l'interface (aperçu 3D).
 *
 * @param port - Canal : un `Worker`, ou un `MessagePort`.
 * @returns Le client.
 * @example
 * ```ts
 * const worker = new Worker(new URL("./mesh.worker.ts", import.meta.url), { type: "module" });
 * const client = createMeshWorkerClient(worker);
 * const { parts, issues } = await client.meshDocument(document, { tolerance: 0.2 });
 * ```
 * @since 0.1.0
 */
export function createMeshWorkerClient(port: IMeshWorkerPort): IMeshWorkerClient {
  const pending = new Map<number, IPending>();
  let nextId = 0;
  let disposed = false;
  const listener = (event: { data: unknown }): void => {
    const { data } = event;
    if (!isMeshResponse(data)) return;
    const request = pending.get(data.id);
    if (!request) return;
    pending.delete(data.id);
    if ("error" in data) request.reject(restoreError(data.error));
    else request.resolve(data.mesh);
  };
  port.addEventListener("message", listener);
  port.start?.();
  return {
    meshDocument(document, options = {}) {
      if (disposed) return Promise.reject(closedError());
      const id = nextId++;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        port.postMessage({ type: MESH_REQUEST, id, document, options });
      });
    },
    dispose() {
      disposed = true;
      port.removeEventListener("message", listener);
      for (const request of pending.values()) request.reject(closedError());
      pending.clear();
    },
  };
}
