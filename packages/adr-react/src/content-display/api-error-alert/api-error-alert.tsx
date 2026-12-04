import { type ApiErrorIssue, isApiRequestError } from "@etiennea20/adr-misc/contract";
import { Alert, AlertTitle, Box, Button, Typography } from "@mui/material";
import type { ReactElement, ReactNode } from "react";

import { CopyableText } from "../copyable-text";

/**
 * Props de {@link ApiErrorAlert}.
 *
 * @example
 * ```tsx
 * const props: IApiErrorAlertProps = { error, onRetry: () => void refetch() };
 * ```
 * @since 0.3.0
 */
export interface IApiErrorAlertProps {
  /** Erreur à afficher : une `ApiRequestError` est détaillée, toute autre valeur est générique. */
  error: unknown;
  /** Titre affiché à la place de celui de l'erreur (« Impossible de charger les livres »). */
  title?: string | undefined;
  /** Affiche un bouton « Réessayer » qui appelle cette fonction. */
  onRetry?: (() => void) | undefined;
  /** Libellé du bouton de nouvel essai. Par défaut : « Réessayer ». */
  retryLabel?: string | undefined;
  /** Affiche la liste des problèmes par champ (`errors[]`). Par défaut `true`. */
  showIssues?: boolean | undefined;
}

const GENERIC_TITLE = "Une erreur est survenue";
const GENERIC_DETAIL =
  "Le serveur n'a pas pu être joint ou une erreur inattendue s'est produite. Réessayez dans un instant.";

/**
 * Liste des problèmes par champ.
 *
 * @param props - Problèmes de l'erreur d'API à lister.
 * @returns La liste.
 */
function IssueList(props: { issues: readonly ApiErrorIssue[] }): ReactElement {
  const { issues } = props;
  return (
    <Box component="ul" sx={{ my: 0.5, pl: 2.5 }}>
      {issues.map((issue) => (
        <li key={`${issue.path}:${issue.message}`}>
          {issue.path ? <strong>{issue.path} : </strong> : null}
          {issue.message}
        </li>
      ))}
    </Box>
  );
}

/**
 * Contenu de l'alerte selon le type d'erreur.
 *
 * @param error - Erreur reçue.
 * @param showIssues - Afficher les problèmes par champ.
 * @returns Titre, détail, problèmes et identifiant de corrélation.
 */
function describe(
  error: unknown,
  showIssues: boolean,
): { title: string; detail: string | undefined; body: ReactNode; requestId: string | undefined } {
  if (!isApiRequestError(error)) {
    return { title: GENERIC_TITLE, detail: GENERIC_DETAIL, body: null, requestId: undefined };
  }
  const { problem, issues, requestId } = error;
  const body = showIssues && issues.length > 0 ? <IssueList issues={issues} /> : null;
  return { title: problem.title, detail: problem.detail, body, requestId };
}

/**
 * Affiche une erreur d'API (format RFC 9457 d'`@etiennea20/adr-misc/contract`) dans une alerte
 * MUI : titre, détail, problèmes par champ et référence copiable (`requestId`) à transmettre au
 * support.
 *
 * À utiliser pour l'échec d'un chargement ou d'une action hors formulaire (les erreurs d'un
 * formulaire vont sur ses champs, voir `applyApiErrorToForm`). Une erreur qui n'est pas une
 * `ApiRequestError` (réseau coupé, bug) reçoit un message générique : son message technique
 * n'est jamais montré à l'utilisateur. L'alerte a le rôle `alert` : elle est annoncée dès son
 * apparition.
 *
 * @param props - Voir {@link IApiErrorAlertProps}.
 * @returns L'alerte d'erreur.
 * @example
 * ```tsx
 * const { error, refetch } = useQuery(booksQuery);
 * if (error) return <ApiErrorAlert error={error} onRetry={() => void refetch()} />;
 * ```
 * @since 0.3.0
 */
export function ApiErrorAlert({
  error,
  title,
  onRetry,
  retryLabel = "Réessayer",
  showIssues = true,
}: IApiErrorAlertProps): ReactElement {
  const content = describe(error, showIssues);
  const action = onRetry ? (
    <Button color="inherit" size="small" onClick={onRetry}>
      {retryLabel}
    </Button>
  ) : undefined;

  return (
    <Alert severity="error" variant="outlined" action={action}>
      <AlertTitle>{title ?? content.title}</AlertTitle>
      {content.detail ? <Typography variant="body2">{content.detail}</Typography> : null}
      {content.body}
      {content.requestId ? (
        <Typography variant="body2" component="div" sx={{ mt: 1 }}>
          Référence :{" "}
          <CopyableText text={content.requestId} label="Copier la référence de l'erreur" />
        </Typography>
      ) : null}
    </Alert>
  );
}
