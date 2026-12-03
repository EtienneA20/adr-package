import { EApiErrorCode, isApiRequestError } from "@etiennea20/adr-misc/contract";
import { Box, Button, type ButtonProps } from "@mui/material";
import { type ReactElement, useState } from "react";

import { ApiErrorAlert } from "../api-error-alert";

/**
 * Props de {@link DownloadButton} : celles du `Button` de MUI, sauf `onClick`.
 *
 * @example
 * ```tsx
 * const props: IDownloadButtonProps = { onDownload: exportBooks, children: "Exporter en CSV" };
 * ```
 * @since 0.3.0
 */
export interface IDownloadButtonProps extends Omit<ButtonProps, "onClick"> {
  /** Lance le téléchargement (souvent `downloadFile` de `/fetch`) ; une promesse rejetée est affichée. */
  onDownload: () => Promise<unknown>;
  /** Libellé. Par défaut : « Exporter ». */
  children?: ButtonProps["children"];
  /**
   * Conseil affiché quand l'export dépasse la limite de lignes (`EXPORT_LIMIT_EXCEEDED`). Par
   * défaut : « Affinez les filtres pour exporter moins de lignes. ».
   */
  limitHint?: string | undefined;
}

/**
 * Titre et conseil de l'alerte selon l'erreur.
 *
 * @param error - Erreur du téléchargement.
 * @param limitHint - Conseil en cas de dépassement de la limite.
 * @returns Le titre de l'alerte, et le conseil éventuel.
 */
function errorTexts(
  error: unknown,
  limitHint: string,
): { title: string; hint: string | undefined } {
  if (isApiRequestError(error) && error.code === EApiErrorCode.EXPORT_LIMIT_EXCEEDED) {
    return { title: "Export trop volumineux", hint: limitHint };
  }
  return { title: "Le téléchargement a échoué", hint: undefined };
}

/**
 * Bouton de téléchargement d'un export : indicateur de chargement et désactivation pendant la
 * requête, puis, en cas d'échec, alerte sous le bouton (format d'erreur d'API, référence
 * copiable), avec un message dédié quand l'export dépasse la limite de lignes du back.
 *
 * À utiliser avec `downloadFile` pour exporter une liste avec les filtres courants.
 *
 * @param props - Voir {@link IDownloadButtonProps}.
 * @returns Le bouton et l'alerte éventuelle.
 * @example
 * ```tsx
 * <DownloadButton onDownload={() => downloadFile(() => api.get("/books/export", { params, responseType: "blob" }))}>
 *   Exporter en CSV
 * </DownloadButton>
 * ```
 * @since 0.3.0
 */
export function DownloadButton({
  onDownload,
  children = "Exporter",
  limitHint = "Affinez les filtres pour exporter moins de lignes.",
  variant = "outlined",
  ...buttonProps
}: IDownloadButtonProps): ReactElement {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const download = async (): Promise<void> => {
    setPending(true);
    setError(null);
    try {
      await onDownload();
    } catch (caught) {
      setError(caught);
    } finally {
      setPending(false);
    }
  };
  const texts = errorTexts(error, limitHint);
  return (
    <Box sx={{ display: "grid", gap: 1, justifyItems: "start" }}>
      <Button {...buttonProps} variant={variant} loading={pending} onClick={() => void download()}>
        {children}
      </Button>
      {error === null ? null : (
        <Box sx={{ justifySelf: "stretch" }}>
          <ApiErrorAlert error={error} title={texts.title} showIssues={false} />
          {texts.hint ? (
            <Box sx={{ mt: 0.5, color: "text.secondary", typography: "body2" }}>{texts.hint}</Box>
          ) : null}
        </Box>
      )}
    </Box>
  );
}
