import type { IMaterial, ISurfacePattern } from "../../material";
import { EIssueSeverity, EValidationIssueCode, type IValidationIssue } from "../../validate";
import { EVolumeKind } from "../../volume";
import type { IPart } from "../part";

/**
 * Avertissement d'apparence : un matériau absent ou un motif ignoré ne gênent ni le maillage ni
 * les exports de fabrication, le rendu retombe sur les matériaux d'aperçu.
 *
 * @param code - Code.
 * @param message - Message.
 * @returns Le problème.
 */
function warning(code: EValidationIssueCode, message: string): IValidationIssue {
  return { code, severity: EIssueSeverity.WARNING, message };
}

/**
 * Identifiants de matériau désignés par une pièce, avec leur origine pour le message.
 *
 * @param part - Pièce.
 * @returns Les références.
 */
function materialReferences(part: IPart): { readonly id: string; readonly origin: string }[] {
  const appearance = part.appearance;
  if (appearance === undefined) return [];
  const zones = Object.entries(appearance.zoneMaterials).map(([zone, id]) => ({
    id: id,
    origin: `zone « ${zone} »`,
  }));
  const patterns = appearance.patterns.flatMap(({ id, materialId }) =>
    materialId === undefined ? [] : [{ id: materialId, origin: `motif « ${id} »` }],
  );
  const main =
    appearance.materialId === undefined ? [] : [{ id: appearance.materialId, origin: "pièce" }];
  return [...main, ...zones, ...patterns];
}

/**
 * Problèmes d'un motif : plages de bord absentes, pièce sans plaque.
 *
 * @param part - Pièce.
 * @param pattern - Motif.
 * @returns Les problèmes.
 */
function patternIssues(part: IPart, pattern: ISurfacePattern): IValidationIssue[] {
  const names = new Set(part.edgeRanges.map(({ name }) => name));
  const unknown = (pattern.edgeRanges ?? [])
    .filter((name) => !names.has(name))
    .map((name) =>
      warning(
        EValidationIssueCode.UNKNOWN_EDGE_RANGE,
        `Motif « ${pattern.id} » : aucune plage de bord « ${name} » dans la pièce.`,
      ),
    );
  const plate = part.volume?.kind === EVolumeKind.EXTRUSION;
  return plate
    ? unknown
    : [
        ...unknown,
        warning(
          EValidationIssueCode.INVALID_PATTERN,
          `Motif « ${pattern.id} » : seule une plaque (extrusion) reçoit des motifs, il est ignoré.`,
        ),
      ];
}

/**
 * Problèmes de l'apparence d'une pièce, en avertissements : matériaux absents du document
 * (`UNKNOWN_MATERIAL`), plages de bord absentes (`UNKNOWN_EDGE_RANGE`), motifs sur une pièce
 * sans plaque (`INVALID_PATTERN`).
 *
 * @param part - Pièce.
 * @param materials - Matériaux du document.
 * @returns Les problèmes ; une liste vide pour une pièce sans apparence.
 * @internal
 */
export function appearanceIssues(
  part: IPart,
  materials: readonly IMaterial[],
): readonly IValidationIssue[] {
  const known = new Set(materials.map(({ id }) => id));
  const missing = materialReferences(part)
    .filter(({ id }) => !known.has(id))
    .map(({ id, origin }) =>
      warning(
        EValidationIssueCode.UNKNOWN_MATERIAL,
        `Matériau « ${id} » (${origin}) absent du document.`,
      ),
    );
  const patterns = (part.appearance?.patterns ?? []).flatMap((pattern) =>
    patternIssues(part, pattern),
  );
  return [...missing, ...patterns];
}
