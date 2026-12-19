import { getContentDispositionFileName } from "@etiennea20/adr-misc";
import type { AxiosResponse } from "axios";

import { downloadBlob } from "../../ui";
import { toApiRequestError } from "../to-api-request-error";

/**
 * Options de {@link downloadFile}.
 *
 * @example
 * ```ts
 * const options: IDownloadFileOptions = { fallbackFileName: "livres.csv" };
 * ```
 * @since 0.3.0
 */
export interface IDownloadFileOptions {
  /** Nom utilisé si la réponse n'a pas d'en-tête `Content-Disposition`. Par défaut : « export ». */
  fallbackFileName?: string | undefined;
}

/**
 * Télécharge un export du back (adr-nest) : exécute la requête (à faire avec
 * `responseType: "blob"`), enregistre le fichier sous le nom de l'en-tête
 * `Content-Disposition` (`filename*` en UTF-8, sinon `filename`) et renvoie ce nom.
 *
 * En cas d'échec, rejette une `ApiRequestError` lue dans le corps de l'erreur (même reçu en
 * `Blob`) : en particulier `400 EXPORT_LIMIT_EXCEEDED` quand l'export dépasse la limite de lignes,
 * à afficher avec `DownloadButton` ou `ApiErrorAlert`.
 *
 * @param request - Requête Axios qui renvoie le fichier.
 * @param options - Nom de repli.
 * @returns Le nom sous lequel le fichier a été enregistré.
 * @throws {@link ApiRequestError} (ou l'erreur d'origine sans réponse) si la requête échoue.
 * @example
 * ```ts
 * await downloadFile(() =>
 *   api.get("/books/export", { params: { ...toListQuerySearchParams(query), format: "csv" }, responseType: "blob" }),
 * );
 * ```
 * @since 0.3.0
 */
export async function downloadFile(
  request: () => Promise<AxiosResponse<Blob>>,
  options: IDownloadFileOptions = {},
): Promise<string> {
  let response: AxiosResponse<Blob>;
  try {
    response = await request();
  } catch (error) {
    throw await toApiRequestError(error);
  }
  const header: unknown = (response.headers as Record<string, unknown>)["content-disposition"];
  const fileName =
    getContentDispositionFileName(typeof header === "string" ? header : undefined) ??
    options.fallbackFileName ??
    "export";
  downloadBlob(response.data, fileName);
  return fileName;
}
