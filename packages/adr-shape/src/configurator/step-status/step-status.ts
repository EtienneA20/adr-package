import type { IConfiguratorIssue, IConfiguratorStep } from "../configurator-step";

/**
 * Statut d'une étape de configurateur.
 *
 * @example
 * ```ts
 * statuses.filter(({ status }) => status === EStepStatus.ERROR);
 * ```
 * @since 0.1.0
 */
export const EStepStatus = {
  /** Jamais ouverte, ou ouverte sans modification. */
  UNTOUCHED: "untouched",
  /** Modifiée depuis son ouverture ou sa dernière validation, sans problème à signaler. */
  MODIFIED: "modified",
  /** Validée, et inchangée depuis. */
  VALID: "valid",
  /** A des problèmes : étape quittée ou déjà validée, puis rendue invalide. */
  ERROR: "error",
} as const;

/** Valeur possible de {@link EStepStatus}. */
export type EStepStatus = (typeof EStepStatus)[keyof typeof EStepStatus];

/**
 * État calculé d'une étape affichée.
 *
 * @example
 * ```ts
 * for (const { step, status, reachable } of configuratorStatus(steps, state, document)) {
 *   console.log(step.title, status, reachable);
 * }
 * ```
 * @since 0.1.0
 */
export interface IStepStatus {
  /** Étape. */
  readonly step: IConfiguratorStep;
  /** Statut. */
  readonly status: EStepStatus;
  /** Problèmes actuels de l'étape (même quand le statut ne les signale pas encore). */
  readonly issues: readonly IConfiguratorIssue[];
  /** Étape courante. */
  readonly active: boolean;
  /** Étape atteignable par {@link goToStep}. */
  readonly reachable: boolean;
}
