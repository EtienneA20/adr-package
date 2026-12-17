import { ShapeError } from "../../errors";

/**
 * Erreur `ShapeError` levée par une action, pour la comparer avec `toMatchObject` (code et
 * détails partiels) sans matcher asymétrique typé `any`.
 *
 * @param action - Action qui doit lever.
 * @returns L'erreur levée.
 * @throws {@link Error} Si l'action ne lève rien ou lève autre chose qu'une `ShapeError`.
 * @internal
 */
export function shapeErrorOf(action: () => unknown): ShapeError {
  try {
    action();
  } catch (error) {
    if (error instanceof ShapeError) return error;
    throw error;
  }
  throw new Error("Aucune ShapeError levée.");
}
