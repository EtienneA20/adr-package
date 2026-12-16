/** Entité DXF lue, de même forme que celle du lecteur (privé) de `io-dxf`. */
interface IDxfTestEntity {
  readonly type: string;
  readonly pairs: readonly { readonly code: number; readonly value: string }[];
  readonly vertices: readonly IDxfTestEntity[];
}

/** Paire de groupe DXF écrite en test : code et valeur. */
export type DxfTestPair = readonly [number, number | string];

/**
 * Entité DXF de test.
 *
 * @param type - Type (`LINE`, `SPLINE`…).
 * @param pairs - Paires, dans l'ordre.
 * @param vertices - Sommets d'une POLYLINE.
 * @returns L'entité.
 * @example
 * ```ts
 * dxfEntity("LINE", [[10, 0], [20, 0], [11, 5], [21, 0]]);
 * ```
 */
export function dxfEntity(
  type: string,
  pairs: readonly DxfTestPair[],
  vertices: readonly IDxfTestEntity[] = [],
): IDxfTestEntity {
  return { type, pairs: pairs.map(([code, value]) => ({ code, value: String(value) })), vertices };
}

/**
 * Texte DXF minimal de test : en-tête facultatif (`$INSUNITS`) et section ENTITIES.
 *
 * @param entities - Entités, chacune écrite `0 / type` puis ses paires.
 * @param units - Code d'unité de l'en-tête, absent si omis.
 * @returns Le texte, lignes séparées par `\n`.
 * @example
 * ```ts
 * dxfText([["CIRCLE", [[10, 0], [20, 0], [40, 5]]]], 4);
 * ```
 */
export function dxfText(
  entities: readonly (readonly [string, readonly DxfTestPair[]])[],
  units?: number,
): string {
  const lines: (number | string)[] = [];
  if (units !== undefined)
    lines.push(0, "SECTION", 2, "HEADER", 9, "$INSUNITS", 70, units, 0, "ENDSEC");
  lines.push(0, "SECTION", 2, "ENTITIES");
  for (const [type, pairs] of entities) lines.push(0, type, ...pairs.flat());
  lines.push(0, "ENDSEC", 0, "EOF");
  return `${lines.join("\n")}\n`;
}
