/**
 * Canal de messages commun à `Worker`, `MessagePort` et au `self` d'un worker : ce dont ont
 * besoin `exposeMeshWorker` et `createMeshWorkerClient`, sans dépendre du DOM.
 *
 * @example
 * ```ts
 * const port: IMeshWorkerPort = new Worker(new URL("./mesh.worker.ts", import.meta.url), {
 *   type: "module",
 * });
 * ```
 * @since 0.1.0
 */
export interface IMeshWorkerPort {
  /** Envoie un message, en transférant les tampons listés (sans copie). */
  postMessage(message: unknown, transfer?: Transferable[]): void;
  /** Écoute les messages. */
  addEventListener(type: "message", listener: (event: { data: unknown }) => void): void;
  /** Cesse d'écouter. */
  removeEventListener(type: "message", listener: (event: { data: unknown }) => void): void;
  /** Démarre la réception (exigé par un `MessagePort` écouté par `addEventListener`). */
  start?(): void;
}
