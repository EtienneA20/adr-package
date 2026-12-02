import { textOf } from "../../form-shared";
import type { IFieldOption } from "../field-option";

/**
 * Retrouve l'option d'une valeur, par comparaison de texte : une valeur `"2"` lue dans un
 * contrôle natif retrouve l'option de valeur `2`.
 *
 * @typeParam TValue - Type des valeurs.
 * @param options - Options du champ.
 * @param value - Valeur cherchée.
 * @returns L'option, si elle existe.
 * @internal
 */
export function findOption<TValue extends string | number>(
  options: readonly IFieldOption<TValue>[],
  value: unknown,
): IFieldOption<TValue> | undefined {
  const text = textOf(value);
  if (text === "") return undefined;
  return options.find((option) => String(option.value) === text);
}
