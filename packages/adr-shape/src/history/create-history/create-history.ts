import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IHistory } from "../history-entry";

/**
 * Nombre d'entrées gardées par défaut dans un historique.
 *
 * @example
 * ```ts
 * createHistory().limit === DEFAULT_HISTORY_LIMIT; // true
 * ```
 * @since 0.1.0
 */
export const DEFAULT_HISTORY_LIMIT = 100;

/**
 * Options de `createHistory` et de `createEditorState`.
 *
 * @example
 * ```ts
 * const options: IHistoryOptions = { limit: 50 };
 * ```
 * @since 0.1.0
 */
export interface IHistoryOptions {
  /** Nombre maximal d'entrées annulables, entier ≥ 1 (défaut : `DEFAULT_HISTORY_LIMIT`). */
  readonly limit?: number;
}

/**
 * Crée un historique vide.
 *
 * @param options - Nombre maximal d'entrées annulables.
 * @returns L'historique.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la limite n'est pas un entier ≥ 1.
 * @example
 * ```ts
 * const history = createHistory({ limit: 50 });
 * ```
 * @since 0.1.0
 */
export function createHistory(options: IHistoryOptions = {}): IHistory {
  const { limit = DEFAULT_HISTORY_LIMIT } = options;
  if (!Number.isInteger(limit) || limit < 1) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `La limite de l'historique doit être un entier supérieur ou égal à 1 (reçu : ${String(limit)}).`,
      { limit },
    );
  }
  return { past: [], future: [], limit };
}
