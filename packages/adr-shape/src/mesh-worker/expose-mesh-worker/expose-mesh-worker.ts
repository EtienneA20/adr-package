import { meshDocument } from "../../mesh-build";
import type { IMeshWorkerPort } from "../mesh-worker-port";
import {
  MESH_RESPONSE,
  isMeshRequest,
  meshBuffers,
  serializeError,
  type IMeshRequest,
} from "../mesh-worker-protocol";

/**
 * Côté worker : répond aux requêtes de `createMeshWorkerClient` reçues sur le canal, en
 * maillant le document hors du fil principal. Les tampons des maillages sont transférés (sans
 * copie) ; une erreur est renvoyée à la page, qui la relève avec sa classe (`ShapeError`
 * comprise). Les autres messages du canal sont ignorés.
 *
 * À appeler une fois dans le module du worker ; le maillage d'un document modifié se fait ainsi
 * sans figer l'interface.
 *
 * @param port - Canal : `self` dans un worker, ou un `MessagePort`.
 * @returns La fonction qui cesse d'écouter le canal.
 * @example
 * ```ts
 * // mesh.worker.ts
 * import { exposeMeshWorker } from "@etiennea20/adr-shape/mesh";
 * exposeMeshWorker(self);
 * ```
 * @since 0.1.0
 */
export function exposeMeshWorker(port: IMeshWorkerPort): () => void {
  const answer = ({ id, document, options }: IMeshRequest): void => {
    try {
      const mesh = meshDocument(document, options);
      port.postMessage({ type: MESH_RESPONSE, id, mesh }, meshBuffers(mesh));
    } catch (error) {
      port.postMessage({ type: MESH_RESPONSE, id, error: serializeError(error) });
    }
  };
  const listener = (event: { data: unknown }): void => {
    if (isMeshRequest(event.data)) answer(event.data);
  };
  port.addEventListener("message", listener);
  port.start?.();
  return () => {
    port.removeEventListener("message", listener);
  };
}
