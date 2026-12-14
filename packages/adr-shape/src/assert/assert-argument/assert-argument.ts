import { EShapeErrorCode, ShapeError } from "../../errors";

/**
 * Vérifie qu'un nombre est fini.
 *
 * @param value - Valeur reçue.
 * @param name - Nom du paramètre, repris dans le message.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la valeur est `NaN` ou infinie.
 * @internal
 */
export function assertFinite(value: number, name: string): void {
  if (!Number.isFinite(value)) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `« ${name} » doit être un nombre fini (reçu : ${String(value)}).`,
      { name, value },
    );
  }
}

/**
 * Vérifie qu'un nombre est fini et strictement positif (tolérance, rayon, dimension…).
 *
 * @param value - Valeur reçue.
 * @param name - Nom du paramètre, repris dans le message.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la valeur n'est pas finie ou est ≤ 0.
 * @internal
 */
export function assertPositive(value: number, name: string): void {
  if (!(Number.isFinite(value) && value > 0)) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `« ${name} » doit être un nombre strictement positif (reçu : ${String(value)}).`,
      { name, value },
    );
  }
}

/**
 * Vérifie qu'un paramètre de courbe est dans [0, 1].
 *
 * @param t - Paramètre reçu.
 * @throws {@link ShapeError} `INVALID_PARAMETER` si `t` n'est pas dans [0, 1].
 * @internal
 */
export function assertParameter(t: number): void {
  if (!(t >= 0 && t <= 1)) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_PARAMETER,
      `Le paramètre t doit être compris entre 0 et 1 (reçu : ${String(t)}).`,
      { t },
    );
  }
}

/**
 * Vérifie une condition sur un paramètre (borne, intégralité…) dont la règle se dit en
 * quelques mots.
 *
 * @param valid - Résultat du contrôle.
 * @param name - Nom du paramètre, repris dans le message.
 * @param value - Valeur reçue.
 * @param expected - Règle attendue (« un entier de 0 à 15 »).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si `valid` est faux.
 * @internal
 */
export function assertArgument(
  valid: boolean,
  name: string,
  value: unknown,
  expected: string,
): void {
  if (!valid) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `« ${name} » doit être ${expected} (reçu : ${String(value)}).`,
      { name, value },
    );
  }
}
