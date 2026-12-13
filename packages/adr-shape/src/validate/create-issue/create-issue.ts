import type { IPathLocation } from "../../path";
import type { IVec2 } from "../../vector";
import { EIssueSeverity } from "../issue-severity";
import type { IValidationIssue } from "../validation-issue";
import { EValidationIssueCode } from "../validation-issue-code";

/** Codes de gravité « avertissement » : corrigibles automatiquement, jamais bloquants. */
const WARNINGS: ReadonlySet<EValidationIssueCode> = new Set([
  EValidationIssueCode.WRONG_ORIENTATION,
  EValidationIssueCode.SHORT_SEGMENT,
  EValidationIssueCode.ARC_ORIGIN_MISMATCH,
]);

/**
 * Crée un problème de validation ; la gravité découle du code.
 *
 * @param code - Code du problème.
 * @param message - Message en français.
 * @param where - Position et point du problème, s'ils existent.
 * @returns Le problème.
 * @internal
 */
export function createIssue(
  code: EValidationIssueCode,
  message: string,
  where: { readonly location?: IPathLocation; readonly point?: IVec2 } = {},
): IValidationIssue {
  const severity = WARNINGS.has(code) ? EIssueSeverity.WARNING : EIssueSeverity.ERROR;
  return { code, severity, message, ...where };
}
