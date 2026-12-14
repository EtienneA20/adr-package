import type { IShapeDocument } from "../../document";
import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IConfiguratorStep } from "../configurator-step";
import { stepFingerprint } from "../step-fingerprint";

/**
 * État sérialisable d'un configurateur : étape courante et empreintes des parties du document
 * éditées par chaque étape. Le statut des étapes en est déduit ({@link configuratorStatus}) :
 * il suit le document, y compris après une annulation.
 *
 * @example
 * ```ts
 * const state: IConfiguratorState = createConfiguratorState(steps, document);
 * ```
 * @since 0.1.0
 */
export interface IConfiguratorState {
  /** Étape courante. */
  readonly activeStepId: string;
  /** Empreinte de chaque étape ouverte, prise à sa première ouverture. */
  readonly visited: Readonly<Record<string, string>>;
  /** Empreinte de chaque étape à sa dernière validation. */
  readonly validated: Readonly<Record<string, string>>;
}

/**
 * Vérifie que les identifiants des étapes sont uniques et non vides.
 *
 * @param steps - Étapes.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` ou `DUPLICATE_ID`.
 */
function checkSteps(steps: readonly IConfiguratorStep[]): void {
  const seen = new Set<string>();
  for (const { id } of steps) {
    if (id === "") {
      throw new ShapeError(EShapeErrorCode.INVALID_ARGUMENT, "Une étape n'a pas d'identifiant.");
    }
    if (seen.has(id)) {
      throw new ShapeError(
        EShapeErrorCode.DUPLICATE_ID,
        `L'étape « ${id} » est déclarée deux fois.`,
        {
          id,
        },
      );
    }
    seen.add(id);
  }
}

/**
 * Crée l'état initial d'un configurateur : la première étape affichée est ouverte.
 *
 * @param steps - Étapes, dans l'ordre.
 * @param document - Document de départ.
 * @returns L'état initial.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour une étape sans identifiant ;
 * `DUPLICATE_ID` pour deux étapes de même identifiant ; `STEP_NOT_FOUND` si aucune étape
 * n'est affichée.
 * @example
 * ```ts
 * let state = createConfiguratorState(steps, document);
 * ```
 * @since 0.1.0
 */
export function createConfiguratorState(
  steps: readonly IConfiguratorStep[],
  document: IShapeDocument,
): IConfiguratorState {
  checkSteps(steps);
  const first = steps.find((step) => step.isVisible?.(document) ?? true);
  if (!first) {
    throw new ShapeError(
      EShapeErrorCode.STEP_NOT_FOUND,
      "Le configurateur n'affiche aucune étape.",
    );
  }
  return {
    activeStepId: first.id,
    visited: { [first.id]: stepFingerprint(first, document) },
    validated: {},
  };
}
