/**
 * Millimètres par unité, pour chaque code `$INSUNITS` d'une longueur physique (0 : sans unité,
 * et les unités astronomiques ne sont pas reprises).
 */
const MILLIMETERS_PER_UNIT: ReadonlyMap<number, number> = new Map([
  [1, 25.4], // pouce
  [2, 304.8], // pied
  [3, 1_609_344], // mile
  [4, 1], // millimètre
  [5, 10], // centimètre
  [6, 1000], // mètre
  [7, 1_000_000], // kilomètre
  [8, 0.0000254], // micropouce
  [9, 0.0254], // mil
  [10, 914.4], // yard
  [11, 0.0000001], // ångström
  [12, 0.000001], // nanomètre
  [13, 0.001], // micron
  [14, 100], // décimètre
  [15, 10_000], // décamètre
  [16, 100_000], // hectomètre
]);

/**
 * Facteur de conversion en mm d'un code d'unité DXF (`$INSUNITS`).
 *
 * @param code - Code de l'en-tête, absent si le fichier n'en déclare pas.
 * @returns Les millimètres par unité, ou `undefined` sans unité physique connue.
 * @internal
 */
export function dxfUnitScale(code: number | undefined): number | undefined {
  return code === undefined ? undefined : MILLIMETERS_PER_UNIT.get(code);
}
