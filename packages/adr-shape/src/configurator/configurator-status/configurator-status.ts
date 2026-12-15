import type { IShapeDocument } from "../../document";
import type { IConfiguratorState } from "../configurator-state";
import type { IConfiguratorIssue, IConfiguratorStep } from "../configurator-step";
import { stepFingerprint } from "../step-fingerprint";
import { EStepStatus, type IStepStatus } from "../step-status";
import { effectiveActive, visibleSteps } from "../visible-steps";

/**
 * Statut d'une étape.
 *
 * @param state - État.
 * @param step - Étape.
 * @param current - Problèmes, empreinte actuelle et étape courante.
 * @returns Le statut.
 */
function statusOf(
  state: IConfiguratorState,
  step: IConfiguratorStep,
  current: {
    readonly issues: readonly IConfiguratorIssue[];
    readonly fingerprint: string;
    readonly active: boolean;
  },
): EStepStatus {
  const { issues, fingerprint, active } = current;
  const baseline = state.visited[step.id];
  if (baseline === undefined) return EStepStatus.UNTOUCHED;
  const validated = state.validated[step.id];
  if (issues.length > 0 && (!active || validated !== undefined)) return EStepStatus.ERROR;
  if (issues.length === 0 && validated === fingerprint) return EStepStatus.VALID;
  return fingerprint === (validated ?? baseline) ? EStepStatus.UNTOUCHED : EStepStatus.MODIFIED;
}

/**
 * Calcule le statut de chaque étape affichée : problèmes, statut (jamais ouverte, modifiée,
 * valide, en erreur), étape courante et étapes atteignables. Une étape est atteignable si elle
 * est valide, ou si toutes les étapes affichées qui la précèdent le sont : l'utilisateur
 * revient librement en arrière et avance jusqu'à la première étape non validée.
 *
 * Le statut suit le document : une étape validée repasse à « modifiée » (ou « en erreur »)
 * dès que sa partie du document change, et redevient valide si la modification est annulée.
 *
 * @param steps - Étapes, dans l'ordre.
 * @param state - État du configurateur.
 * @param document - Document courant.
 * @returns Le statut des étapes affichées, dans l'ordre.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la valeur suivie d'une étape (`select`)
 * n'est pas sérialisable en JSON.
 * @example
 * ```ts
 * const statuses = configuratorStatus(steps, state, document);
 * const current = statuses.find(({ active }) => active);
 * ```
 * @since 0.1.0
 */
export function configuratorStatus(
  steps: readonly IConfiguratorStep[],
  state: IConfiguratorState,
  document: IShapeDocument,
): IStepStatus[] {
  const visible = visibleSteps(steps, document);
  const activeId = effectiveActive(steps, visible, state.activeStepId);
  let previousValid = true;
  return visible.map((step) => {
    const issues = step.validate?.(document) ?? [];
    const active = step.id === activeId;
    const fingerprint = stepFingerprint(step, document);
    const status = statusOf(state, step, { issues, fingerprint, active });
    const reachable = previousValid || status === EStepStatus.VALID;
    previousValid &&= status === EStepStatus.VALID;
    return { step, status, issues, active, reachable };
  });
}
