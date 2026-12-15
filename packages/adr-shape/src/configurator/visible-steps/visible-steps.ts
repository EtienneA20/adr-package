import type { IShapeDocument } from "../../document";
import type { IConfiguratorStep } from "../configurator-step";

/**
 * Étapes affichées pour un document.
 *
 * @param steps - Étapes.
 * @param document - Document.
 * @returns Les étapes dont la condition d'affichage est remplie, dans l'ordre.
 * @internal
 */
export function visibleSteps(
  steps: readonly IConfiguratorStep[],
  document: IShapeDocument,
): IConfiguratorStep[] {
  return steps.filter((step) => step.isVisible?.(document) ?? true);
}

/**
 * Étape courante effective : celle de l'état si elle est affichée, sinon la dernière étape
 * affichée qui la précède (ou la première affichée) : une option décochée peut masquer
 * l'étape où se trouvait l'utilisateur.
 *
 * @param steps - Toutes les étapes.
 * @param visible - Étapes affichées (au moins une).
 * @param activeStepId - Étape courante de l'état.
 * @returns L'identifiant de l'étape courante effective.
 * @internal
 */
export function effectiveActive(
  steps: readonly IConfiguratorStep[],
  visible: readonly IConfiguratorStep[],
  activeStepId: string,
): string | undefined {
  const shown = new Set(visible.map(({ id }) => id));
  if (shown.has(activeStepId)) return activeStepId;
  const index = steps.findIndex(({ id }) => id === activeStepId);
  const before = steps.slice(0, Math.max(index, 0)).filter(({ id }) => shown.has(id));
  return (before.at(-1) ?? visible[0])?.id;
}
