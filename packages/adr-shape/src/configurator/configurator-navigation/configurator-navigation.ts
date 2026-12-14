import { itemAt } from "../../assert";
import type { IShapeDocument } from "../../document";
import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IConfiguratorState } from "../configurator-state";
import { configuratorStatus } from "../configurator-status";
import type { IConfiguratorStep } from "../configurator-step";
import { stepFingerprint } from "../step-fingerprint";
import { EStepStatus, type IStepStatus } from "../step-status";

/**
 * Ouvre une étape : elle devient courante et reçoit son empreinte de départ à sa première
 * ouverture.
 *
 * @param state - État.
 * @param step - Étape ouverte.
 * @param document - Document.
 * @returns Le nouvel état.
 */
function open(
  state: IConfiguratorState,
  step: IConfiguratorStep,
  document: IShapeDocument,
): IConfiguratorState {
  const visited =
    state.visited[step.id] === undefined
      ? { ...state.visited, [step.id]: stepFingerprint(step, document) }
      : state.visited;
  return { ...state, activeStepId: step.id, visited };
}

/**
 * Statut de l'étape courante effective.
 *
 * @param statuses - Statuts des étapes affichées.
 * @returns L'index et le statut de l'étape courante.
 * @throws {@link ShapeError} `STEP_NOT_FOUND` si aucune étape n'est affichée.
 */
function activeOf(statuses: readonly IStepStatus[]): { index: number; current: IStepStatus } {
  const index = statuses.findIndex(({ active }) => active);
  const current = statuses[index];
  if (!current) {
    throw new ShapeError(
      EShapeErrorCode.STEP_NOT_FOUND,
      "Le configurateur n'affiche aucune étape.",
    );
  }
  return { index, current };
}

/**
 * Ouvre une étape atteignable (déjà validée, ou dont toutes les étapes précédentes le sont).
 *
 * @param steps - Étapes, dans l'ordre.
 * @param state - État du configurateur.
 * @param document - Document courant.
 * @param stepId - Étape à ouvrir.
 * @returns Le nouvel état.
 * @throws {@link ShapeError} `STEP_NOT_FOUND` si l'étape n'existe pas ou n'est pas affichée ;
 * `STEP_NOT_REACHABLE` si une étape précédente n'est pas validée.
 * @example
 * ```ts
 * if (status.reachable) state = goToStep(steps, state, document, status.step.id);
 * ```
 * @since 0.1.0
 */
export function goToStep(
  steps: readonly IConfiguratorStep[],
  state: IConfiguratorState,
  document: IShapeDocument,
  stepId: string,
): IConfiguratorState {
  const target = configuratorStatus(steps, state, document).find(({ step }) => step.id === stepId);
  if (!target) {
    throw new ShapeError(
      EShapeErrorCode.STEP_NOT_FOUND,
      `L'étape « ${stepId} » n'existe pas ou n'est pas affichée.`,
      { stepId },
    );
  }
  if (!target.reachable) {
    throw new ShapeError(
      EShapeErrorCode.STEP_NOT_REACHABLE,
      `L'étape « ${target.step.title} » n'est pas encore accessible : validez d'abord les étapes précédentes.`,
      { stepId },
    );
  }
  return open(state, target.step, document);
}

/**
 * Valide l'étape courante et ouvre l'étape affichée suivante (sur la dernière étape, la valide
 * seulement : le configurateur est alors complet, voir {@link isConfiguratorComplete}).
 *
 * @param steps - Étapes, dans l'ordre.
 * @param state - État du configurateur.
 * @param document - Document courant.
 * @returns Le nouvel état.
 * @throws {@link ShapeError} `STEP_INVALID` si l'étape courante a des problèmes (ils sont
 * dans `details.issues`) ; `STEP_NOT_FOUND` si aucune étape n'est affichée.
 * @example
 * ```ts
 * try {
 *   state = nextStep(steps, state, document);
 * } catch (error) {
 *   if (error instanceof ShapeError && error.code === EShapeErrorCode.STEP_INVALID) showIssues();
 * }
 * ```
 * @since 0.1.0
 */
export function nextStep(
  steps: readonly IConfiguratorStep[],
  state: IConfiguratorState,
  document: IShapeDocument,
): IConfiguratorState {
  const statuses = configuratorStatus(steps, state, document);
  const { index, current } = activeOf(statuses);
  if (current.issues.length > 0) {
    throw new ShapeError(
      EShapeErrorCode.STEP_INVALID,
      `L'étape « ${current.step.title} » n'est pas valide : ${itemAt(current.issues, 0).message}`,
      { stepId: current.step.id, issues: current.issues },
    );
  }
  const validated = {
    ...state.validated,
    [current.step.id]: stepFingerprint(current.step, document),
  };
  const opened = open(state, current.step, document);
  const next = statuses[index + 1];
  return next ? open({ ...opened, validated }, next.step, document) : { ...opened, validated };
}

/**
 * Revient à l'étape affichée précédente, sans valider l'étape courante.
 *
 * @param steps - Étapes, dans l'ordre.
 * @param state - État du configurateur.
 * @param document - Document courant.
 * @returns Le nouvel état (`state` lui-même sur la première étape).
 * @throws {@link ShapeError} `STEP_NOT_FOUND` si aucune étape n'est affichée.
 * @example
 * ```ts
 * state = previousStep(steps, state, document);
 * ```
 * @since 0.1.0
 */
export function previousStep(
  steps: readonly IConfiguratorStep[],
  state: IConfiguratorState,
  document: IShapeDocument,
): IConfiguratorState {
  const statuses = configuratorStatus(steps, state, document);
  const { index } = activeOf(statuses);
  const previous = statuses[index - 1];
  return previous ? open(state, previous.step, document) : state;
}

/**
 * Indique si toutes les étapes affichées sont validées et inchangées depuis.
 *
 * @param steps - Étapes, dans l'ordre.
 * @param state - État du configurateur.
 * @param document - Document courant.
 * @returns `true` si le configurateur est complet.
 * @example
 * ```ts
 * if (isConfiguratorComplete(steps, state, document)) await order(document);
 * ```
 * @since 0.1.0
 */
export function isConfiguratorComplete(
  steps: readonly IConfiguratorStep[],
  state: IConfiguratorState,
  document: IShapeDocument,
): boolean {
  const statuses = configuratorStatus(steps, state, document);
  return statuses.length > 0 && statuses.every(({ status }) => status === EStepStatus.VALID);
}
