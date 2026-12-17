import { itemAt } from "../../assert";
import { EShapeErrorCode, ShapeError } from "../../errors";

/**
 * Paire d'un fichier DXF : un code de groupe (nature de la valeur) et sa valeur.
 *
 * @internal
 */
export interface IDxfPair {
  readonly code: number;
  readonly value: string;
}

/**
 * Entité DXF : son type (`LINE`, `ARC`…), ses paires, et pour une POLYLINE (R12) ses sommets
 * (entités VERTEX lues jusqu'au SEQEND).
 *
 * @internal
 */
export interface IDxfEntity {
  readonly type: string;
  readonly pairs: readonly IDxfPair[];
  readonly vertices: readonly IDxfEntity[];
}

/**
 * Dessin DXF lu : code d'unité de l'en-tête (`$INSUNITS`) et entités de la section ENTITIES
 * (les définitions de blocs sont ignorées).
 *
 * @internal
 */
export interface IDxfDrawing {
  readonly units: number | undefined;
  readonly entities: readonly IDxfEntity[];
}

/** Code de groupe : un entier, éventuellement entouré d'espaces. */
const GROUP_CODE = /^\s*-?\d+\s*$/;

/**
 * Lève l'erreur d'un DXF illisible.
 *
 * @param message - Message.
 * @param details - Détails.
 * @throws {@link ShapeError} `INVALID_DXF`, toujours.
 */
function reject(message: string, details: Record<string, unknown> = {}): never {
  throw new ShapeError(EShapeErrorCode.INVALID_DXF, message, details);
}

/**
 * Découpe un DXF ASCII en paires (deux lignes chacune : code puis valeur).
 *
 * @param text - Texte du fichier.
 * @returns Les paires.
 * @throws {@link ShapeError} `INVALID_DXF` pour un DXF binaire, un nombre de lignes impair ou un
 * code de groupe qui n'est pas un entier.
 * @internal
 */
export function readDxfPairs(text: string): IDxfPair[] {
  if (text.startsWith("AutoCAD Binary DXF")) {
    reject("DXF binaire non pris en charge : enregistrer le fichier en DXF ASCII.");
  }
  const lines = text.split(/\r\n|\r|\n/);
  while (lines.length > 0 && lines.at(-1)?.trim() === "") lines.pop();
  if (lines.length % 2 !== 0) reject("DXF tronqué : la dernière valeur manque.");
  const pairs: IDxfPair[] = [];
  for (let index = 0; index < lines.length; index += 2) {
    const code = itemAt(lines, index);
    if (!GROUP_CODE.test(code)) {
      reject(`Code de groupe invalide ligne ${String(index + 1)} : « ${code.trim()} ».`, {
        line: index + 1,
      });
    }
    pairs.push({ code: Number(code), value: itemAt(lines, index + 1).trim() });
  }
  return pairs;
}

/**
 * Sections du fichier, par nom : paires comprises entre `0 SECTION / 2 nom` et `0 ENDSEC`.
 *
 * @param pairs - Paires du fichier.
 * @returns Les paires de chaque section.
 */
function sections(pairs: readonly IDxfPair[]): Map<string, IDxfPair[]> {
  const found = new Map<string, IDxfPair[]>();
  let current: IDxfPair[] | undefined;
  for (let index = 0; index < pairs.length; index++) {
    const pair = itemAt(pairs, index);
    if (pair.code !== 0) {
      current?.push(pair);
    } else if (pair.value === "SECTION") {
      current = [];
      found.set(pairs[index + 1]?.value ?? "", current);
      index++;
    } else if (pair.value === "ENDSEC" || pair.value === "EOF") {
      current = undefined;
    } else {
      current?.push(pair);
    }
  }
  return found;
}

/**
 * Code d'unité de l'en-tête : valeur du groupe 70 qui suit `9 $INSUNITS`.
 *
 * @param header - Paires de la section HEADER.
 * @returns Le code, ou `undefined` s'il est absent.
 */
function headerUnits(header: readonly IDxfPair[]): number | undefined {
  const index = header.findIndex(({ code, value }) => code === 9 && value === "$INSUNITS");
  const next = header[index + 1];
  return index >= 0 && next?.code === 70 ? Number(next.value) : undefined;
}

/**
 * Regroupe les paires d'une section ENTITIES en enregistrements (un par code 0), puis rattache
 * les VERTEX à leur POLYLINE.
 *
 * @param pairs - Paires de la section.
 * @param maxEntities - Nombre maximal d'enregistrements.
 * @returns Les entités.
 * @throws {@link ShapeError} `INVALID_DXF` au-delà de `maxEntities`.
 */
function entitiesOf(pairs: readonly IDxfPair[], maxEntities: number): IDxfEntity[] {
  const records: { type: string; pairs: IDxfPair[] }[] = [];
  for (const pair of pairs) {
    if (pair.code === 0) {
      if (records.length >= maxEntities) {
        reject(`Le fichier DXF dépasse ${String(maxEntities)} entités.`, { maxEntities });
      }
      records.push({ type: pair.value, pairs: [] });
    } else {
      records.at(-1)?.pairs.push(pair);
    }
  }
  const entities: IDxfEntity[] = [];
  let polyline: { type: string; pairs: IDxfPair[]; vertices: IDxfEntity[] } | undefined;
  for (const record of records) {
    if (record.type === "VERTEX" && polyline) {
      polyline.vertices.push({ ...record, vertices: [] });
    } else if (record.type === "SEQEND") {
      polyline = undefined;
    } else {
      const entity = { ...record, vertices: [] as IDxfEntity[] };
      polyline = record.type === "POLYLINE" ? entity : undefined;
      entities.push(entity);
    }
  }
  return entities;
}

/**
 * Lit un DXF ASCII : unité de l'en-tête et entités de la section ENTITIES.
 *
 * @param text - Texte du fichier.
 * @param maxEntities - Nombre maximal d'entités.
 * @returns Le dessin.
 * @throws {@link ShapeError} `INVALID_DXF` pour un fichier illisible (voir {@link readDxfPairs}),
 * sans section ENTITIES, ou au-delà de `maxEntities`.
 * @internal
 */
export function readDxf(text: string, maxEntities: number): IDxfDrawing {
  const found = sections(readDxfPairs(text));
  const entities = found.get("ENTITIES");
  if (entities === undefined) reject("Aucune section ENTITIES dans le fichier DXF.");
  return {
    units: headerUnits(found.get("HEADER") ?? []),
    entities: entitiesOf(entities, maxEntities),
  };
}
