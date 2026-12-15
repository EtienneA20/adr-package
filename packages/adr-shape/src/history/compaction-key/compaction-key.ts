import { EShapeCommandType, type ShapeCommand } from "../../command";

/**
 * Champs qui désignent la cible de chaque commande fusionnable. Pour ces commandes,
 * appliquer A puis B (même type, même cible) revient à appliquer B seul, et l'inverse de A
 * annule les deux : son instantané ou sa valeur précédente date d'avant A. Les insertions,
 * suppressions et lots n'ont pas cette propriété et ne fusionnent jamais. Un champ pointé
 * (`dimension.id`) désigne un champ imbriqué ; `index` fait partie de la clé des ajouts, pour
 * qu'une insertion à une place donnée ne fusionne qu'avec une commande qui viserait la même.
 */
const TARGET_FIELDS: Partial<Record<EShapeCommandType, readonly string[]>> = {
  [EShapeCommandType.SET_DISPLAY_UNIT]: [],
  [EShapeCommandType.SET_GRID]: [],
  [EShapeCommandType.SET_DOCUMENT_METADATA]: [],
  [EShapeCommandType.MOVE_PART_IN_ORDER]: ["partId"],
  [EShapeCommandType.RENAME_PART]: ["partId"],
  [EShapeCommandType.SET_PART_METADATA]: ["partId"],
  [EShapeCommandType.SET_PLACEMENT]: ["partId"],
  [EShapeCommandType.SET_PART_LOCKED]: ["partId"],
  [EShapeCommandType.SET_PART_VOLUME]: ["partId"],
  [EShapeCommandType.SET_CONTOUR]: ["partId"],
  [EShapeCommandType.MOVE_ANCHOR]: ["partId", "anchorId"],
  [EShapeCommandType.SET_ANCHOR_KIND]: ["partId", "anchorId"],
  [EShapeCommandType.SET_ANCHOR_LOCKED]: ["partId", "anchorId"],
  [EShapeCommandType.SET_HANDLE]: ["partId", "anchorId", "side"],
  [EShapeCommandType.SET_DIMENSION]: ["dimension.id", "index"],
  [EShapeCommandType.SET_REFERENCE]: ["reference.id", "index"],
};

/**
 * Valeur d'un champ, éventuellement imbriqué (`dimension.id`).
 *
 * @param command - Commande.
 * @param field - Chemin du champ, segments séparés par des points.
 * @returns La valeur, ou `undefined` si le dernier champ est absent (les champs intermédiaires
 * existent toujours dans les clés de `TARGET_FIELDS`).
 */
function fieldValue(command: ShapeCommand, field: string): unknown {
  return field
    .split(".")
    .reduce<unknown>((value, key) => (value as Readonly<Record<string, unknown>>)[key], command);
}

/**
 * Clé de fusion d'une commande : deux commandes successives d'un même groupe fusionnent si
 * elles ont la même clé. Un lot non vide dont toutes les commandes fusionnent a pour clé la
 * suite de leurs clés : glisser plusieurs ancres à la fois garde une seule commande par geste.
 *
 * @param command - Commande.
 * @returns La clé (type et cible), ou `undefined` si la commande ne fusionne jamais.
 * @internal
 */
export function compactionKey(command: ShapeCommand): string | undefined {
  if (command.type === EShapeCommandType.BATCH) {
    const keys = command.commands.map(compactionKey);
    const mergeable = keys.length > 0 && keys.every((key) => key !== undefined);
    return mergeable ? JSON.stringify([command.type, ...keys]) : undefined;
  }
  const fields = TARGET_FIELDS[command.type];
  if (!fields) return undefined;
  return JSON.stringify([command.type, ...fields.map((field) => fieldValue(command, field))]);
}
