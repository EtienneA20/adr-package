import type { IShapeDocument } from "../../document";
import { ShapeError, type EShapeErrorCode } from "../../errors";
import type { IMeshOptions } from "../../mesh-build";
import type { IDocumentMesh } from "../../mesh-data";

/**
 * Type d'une requête de maillage.
 *
 * @internal
 */
export const MESH_REQUEST = "adr-shape:mesh-document";
/**
 * Type d'une réponse de maillage.
 *
 * @internal
 */
export const MESH_RESPONSE = "adr-shape:mesh-document-result";

/**
 * Requête de maillage d'un document.
 *
 * @internal
 */
export interface IMeshRequest {
  /** Type du message. */
  readonly type: typeof MESH_REQUEST;
  /** Identifiant, repris par la réponse. */
  readonly id: number;
  /** Document. */
  readonly document: IShapeDocument;
  /** Réglages. */
  readonly options: IMeshOptions;
}

/**
 * Erreur transmise par le worker (une erreur ne traverse pas un canal en gardant sa classe).
 *
 * @internal
 */
export interface ISerializedError {
  /** Nom de la classe. */
  readonly name: string;
  /** Message. */
  readonly message: string;
  /** Code stable d'une `ShapeError`. */
  readonly code?: EShapeErrorCode;
  /** Détails d'une `ShapeError`. */
  readonly details?: Readonly<Record<string, unknown>>;
}

/**
 * Réponse : le maillage, ou l'erreur levée.
 *
 * @internal
 */
export type MeshResponse =
  | { readonly type: typeof MESH_RESPONSE; readonly id: number; readonly mesh: IDocumentMesh }
  | { readonly type: typeof MESH_RESPONSE; readonly id: number; readonly error: ISerializedError };

/**
 * Vrai si un message est du type attendu (les autres messages du canal sont ignorés).
 *
 * @param data - Message reçu.
 * @param type - Type attendu.
 * @returns Le résultat.
 */
function hasType(data: unknown, type: string): data is { type: string; id: number } {
  return (
    typeof data === "object" &&
    data !== null &&
    "type" in data &&
    data.type === type &&
    "id" in data &&
    typeof data.id === "number"
  );
}

/**
 * Vrai si le message est une requête de maillage.
 *
 * @param data - Message reçu.
 * @returns Le résultat.
 * @internal
 */
export function isMeshRequest(data: unknown): data is IMeshRequest {
  return hasType(data, MESH_REQUEST);
}

/**
 * Vrai si le message est une réponse de maillage.
 *
 * @param data - Message reçu.
 * @returns Le résultat.
 * @internal
 */
export function isMeshResponse(data: unknown): data is MeshResponse {
  return hasType(data, MESH_RESPONSE);
}

/**
 * Tampons d'un maillage de document, chacun une fois (transférer deux fois le même échoue).
 *
 * @param mesh - Maillage.
 * @returns Les tampons.
 * @internal
 */
export function meshBuffers(mesh: IDocumentMesh): ArrayBuffer[] {
  const buffers = new Set<ArrayBuffer>();
  for (const { mesh: data } of mesh.parts) {
    for (const array of [data.positions, data.normals, data.uvs, data.indices]) {
      if (array.buffer instanceof ArrayBuffer) buffers.add(array.buffer);
    }
  }
  return [...buffers];
}

/**
 * Erreur prête à traverser le canal.
 *
 * @param error - Erreur levée.
 * @returns Sa forme sérialisable.
 * @internal
 */
export function serializeError(error: unknown): ISerializedError {
  if (error instanceof ShapeError) {
    return { name: error.name, message: error.message, code: error.code, details: error.details };
  }
  return error instanceof Error
    ? { name: error.name, message: error.message }
    : { name: "Error", message: String(error) };
}

/**
 * Erreur reconstruite côté page : une `ShapeError` garde son code et ses détails.
 *
 * @param error - Forme reçue.
 * @returns L'erreur.
 * @internal
 */
export function restoreError(error: ISerializedError): Error {
  if (error.code !== undefined)
    return new ShapeError(error.code, error.message, { ...error.details });
  const restored = new Error(error.message);
  restored.name = error.name;
  return restored;
}
