import { useMutation, type UseMutationResult } from "@tanstack/react-query";

import type { ApiQueryError } from "../create-api-query-client";
import { downloadFile, type IDownloadFileOptions } from "../download-file";
import { useHttpClient } from "../use-http-client";

/**
 * Télécharge un export du back (`createExportFile` d'adr-nest) avec l'instance Axios du
 * `HttpProvider` : `mutate(params)` lance la requête, enregistre le fichier sous le nom de
 * l'en-tête `Content-Disposition` et renvoie ce nom ; `isPending` et `error` (au format d'API,
 * `400 EXPORT_LIMIT_EXCEEDED` compris) suivent l'état.
 *
 * À utiliser avec `DownloadButton` (`onDownload={() => exportBooks.mutateAsync(params)}`), ou
 * un bouton maison. Les paramètres d'une liste : `toListQuerySearchParams(query)` et le format.
 *
 * @param url - URL de l'export.
 * @param options - Nom de repli sans en-tête `Content-Disposition`.
 * @returns Le résultat de `useMutation`, avec le nom du fichier enregistré.
 * @throws {@link Error} Si aucun `HttpProvider` n'englobe le composant.
 * @example
 * ```tsx
 * const exportBooks = useHttpDownload("/livres/export", { fallbackFileName: "livres.csv" });
 * <DownloadButton onDownload={() => exportBooks.mutateAsync({ ...toListQuerySearchParams(query), format: "csv" })}>
 *   Exporter en CSV
 * </DownloadButton>;
 * ```
 * @since 0.3.0
 */
export function useHttpDownload(
  url: string,
  options: IDownloadFileOptions = {},
): UseMutationResult<string, ApiQueryError, Record<string, unknown> | undefined> {
  const client = useHttpClient();
  return useMutation({
    mutationFn: (params: Record<string, unknown> | undefined) =>
      downloadFile(() => client.get<Blob>(url, { params, responseType: "blob" }), options),
  });
}
