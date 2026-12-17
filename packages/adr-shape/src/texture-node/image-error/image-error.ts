import { EShapeErrorCode, ShapeError } from "../../errors";

/**
 * Exécute une opération `sharp` et traduit son échec en `ShapeError`.
 *
 * `sharp` lève des `Error` aux messages anglais et sans code : l'application ne pourrait pas
 * les distinguer des autres erreurs. Le message d'origine reste dans `details.reason`.
 *
 * @typeParam T - Résultat de l'opération.
 * @param action - Action en cours, en tête du message (« Lecture », « Encodage »).
 * @param run - Opération `sharp`.
 * @returns Le résultat de l'opération.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si l'opération échoue.
 * @internal
 */
export async function withImageErrors<T>(action: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `${action} de l'image impossible : ${reason}`,
      { reason },
    );
  }
}
