import { toCsv } from "@etiennea20/adr-misc";

import { cellValue } from "../client-rows";
import type { IDataTableColumn } from "../data-table-types";

/**
 * Valeur d'une cellule dans l'export : texte, nombre ou booléen tels quels, objet en JSON.
 *
 * @param value - Valeur brute.
 * @returns La valeur exportée.
 */
function exportValue(value: unknown): unknown {
  if (value instanceof Date) return value.toISOString();
  return value !== null && typeof value === "object" ? JSON.stringify(value) : value;
}

/**
 * Télécharge les lignes affichées en CSV (séparateur « ; », compatible Excel en français, cellules
 * neutralisées contre l'injection de formules par `toCsv` d'adr-misc), colonnes visibles
 * seulement, dans leur ordre.
 *
 * @typeParam TRow - Type d'une ligne.
 * @param fileName - Nom du fichier, sans extension.
 * @param columns - Colonnes visibles.
 * @param rows - Lignes à exporter.
 * @internal
 */
export function downloadCsv<TRow>(
  fileName: string,
  columns: readonly IDataTableColumn<TRow>[],
  rows: readonly TRow[],
): void {
  const records = rows.map((row) =>
    Object.fromEntries(
      columns.map((column) => [column.header, exportValue(cellValue(column, row))]),
    ),
  );
  const csv = toCsv(records, { columns: columns.map((column) => column.header) });
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${fileName}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
