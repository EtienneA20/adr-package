import { EShapeCommandType, type ShapeCommand } from "../../command";

/**
 * Champs qui désignent la cible de chaque commande fusionnable. Pour ces commandes,
 * appliquer A puis B (même type, même cible) revient à appliquer B seul, et l'inverse de A
 * annule les deux : son instantané ou sa valeur précédente date d'avant A. Les insertions,
 * suppressions et lots n'ont pas cette propriété et ne fusionnent jamais.
 */
const TARGET_FIELDS: Partial<Record<EShapeCommandType, readonly string[]>> = {
  [EShapeCommandType.SET_DISPLAY_UNIT]: [],
  [EShapeCommandType.SET_GRID]: [],
  [EShapeCommandType.SET_DOCUMENT_METADATA]: [],
  [EShapeCommandType.MOVE_PART_IN_ORDER]: ["partId"],
  [EShapeCommandType.RENAME_PART]: ["partId"],
  [EShapeCommandType.SET_PART_METADATA]: ["partId"],
  [EShapeCommandType.SET_PLACEMENT]: ["partId"],
  [EShapeCommandType.SET_CONTOUR]: ["partId"],
  [EShapeCommandType.MOVE_ANCHOR]: ["partId", "anchorId"],
  [EShapeCommandType.SET_ANCHOR_KIND]: ["partId", "anchorId"],
  [EShapeCommandType.SET_HANDLE]: ["partId", "anchorId", "side"],
};

/**
 * Clé de fusion d'une commande : deux commandes successives d'un même groupe fusionnent si
 * elles ont la même clé.
 *
 * @param command - Commande.
 * @returns La clé (type et cible), ou `undefined` si la commande ne fusionne jamais.
 * @internal
 */
export function compactionKey(command: ShapeCommand): string | undefined {
  const fields = TARGET_FIELDS[command.type];
  if (!fields) return undefined;
  const record = command as unknown as Readonly<Record<string, unknown>>;
  return JSON.stringify([command.type, ...fields.map((field) => record[field])]);
}
