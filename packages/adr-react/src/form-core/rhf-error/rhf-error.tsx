import { Alert, AlertTitle, Box, Link, Typography } from "@mui/material";
import type { ReactElement } from "react";
import { type FieldErrors, type FieldValues, useFormContext, useFormState } from "react-hook-form";

import { CopyableText } from "../../content-display";
import { useRHFFormContext } from "../use-rhf-form-context";

/**
 * Props de {@link RHFError}.
 *
 * @example
 * ```tsx
 * const props: IRHFErrorProps = { fieldLabels: { title: "Titre" } };
 * ```
 * @since 0.3.0
 */
export interface IRHFErrorProps {
  /** Titre de l'alerte. Par défaut : « Le formulaire contient des erreurs ». */
  title?: string | undefined;
  /** Liste les champs en erreur (après une soumission), chacun avec un lien qui le cible. Par défaut `true`. */
  showFieldErrors?: boolean | undefined;
  /**
   * Libellés des champs dans la liste, par chemin (`{ "authors.0.name": "Premier auteur" }`).
   * Par défaut : le libellé enregistré par le champ, sinon le chemin.
   */
  fieldLabels?: Readonly<Record<string, string>> | undefined;
}

interface IFieldErrorItem {
  path: string;
  message: string;
}

/**
 * Aplatit l'arbre d'erreurs de react-hook-form en liste de champs (hors erreurs globales).
 *
 * @param errors - Arbre d'erreurs (ou sous-arbre).
 * @param prefix - Chemin du sous-arbre.
 * @returns Les erreurs de champ, dans l'ordre de l'arbre.
 */
function flattenErrors(errors: object, prefix = ""): IFieldErrorItem[] {
  return Object.entries(errors).flatMap(([key, value]: [string, unknown]) => {
    if (key === "root" || key === "ref" || value === null || typeof value !== "object") return [];
    const path = prefix ? `${prefix}.${key}` : key;
    const { message } = value as { message?: unknown };
    if (typeof message === "string") return [{ path, message }];
    return flattenErrors(value, path);
  });
}

/**
 * Erreur globale du formulaire : celle posée par `RHFForm` ou `applyApiErrorToForm`
 * (`root.server`), ou celle d'un schéma sans chemin (`root`).
 *
 * @param errors - Erreurs du formulaire.
 * @returns Message et identifiant de corrélation, s'il y a une erreur globale.
 */
function rootErrorOf(
  errors: FieldErrors,
): { message: string | undefined; requestId: string | undefined } | undefined {
  const server = errors.root?.server;
  if (server) {
    // `setError` conserve `types` sur une erreur globale, même si son type ne l'expose pas.
    const requestId = (server as { types?: Record<string, unknown> }).types?.requestId;
    return {
      message: server.message,
      requestId: typeof requestId === "string" ? requestId : undefined,
    };
  }
  const root = errors.root;
  return root?.message ? { message: root.message, requestId: undefined } : undefined;
}

/**
 * Message de l'erreur globale (sur plusieurs lignes si besoin).
 *
 * @param props - Message, absent s'il n'y a pas d'erreur globale.
 * @returns Le paragraphe, ou rien.
 */
function RootMessage(props: { message: string | undefined }): ReactElement | null {
  if (!props.message) return null;
  return (
    <Typography variant="body2" sx={{ whiteSpace: "pre-line" }}>
      {props.message}
    </Typography>
  );
}

/**
 * Référence copiable de l'erreur, à transmettre au support.
 *
 * @param props - Identifiant de corrélation, s'il est connu.
 * @returns La ligne de référence, ou rien.
 */
function ErrorReference(props: { requestId: string | undefined }): ReactElement | null {
  if (!props.requestId) return null;
  return (
    <Typography variant="body2" component="div" sx={{ mt: 1 }}>
      Référence : <CopyableText text={props.requestId} label="Copier la référence de l'erreur" />
    </Typography>
  );
}

/**
 * Liste des champs en erreur, chacun avec un lien qui lui donne le focus.
 *
 * @param props - Erreurs et libellés des champs.
 * @returns La liste.
 */
function FieldErrorList(props: {
  errors: readonly IFieldErrorItem[];
  labels: Readonly<Record<string, string>>;
}): ReactElement | null {
  const { setFocus } = useFormContext<FieldValues>();
  const { fieldLabel } = useRHFFormContext();
  if (props.errors.length === 0) return null;
  return (
    <Box component="ul" sx={{ my: 0.5, pl: 2.5 }}>
      {props.errors.map(({ path, message }) => (
        <li key={path}>
          <Link
            component="button"
            type="button"
            onClick={() => {
              setFocus(path);
            }}
          >
            {props.labels[path] ?? fieldLabel(path) ?? path}
          </Link>{" "}
          : {message}
        </li>
      ))}
    </Box>
  );
}

/**
 * Résumé des erreurs d'un formulaire, en tête de celui-ci : erreur globale renvoyée par le
 * serveur (avec sa référence copiable) et, après une soumission, la liste des champs à corriger
 * avec un lien qui place le focus sur chacun. Chaque champ est nommé par son libellé (enregistré
 * par les champs du package dans un `RHFForm` ou un `RHFFormProvider`), sinon par son chemin.
 *
 * À placer au début d'un `RHFForm` : sur un long formulaire, l'utilisateur voit d'un coup ce qui
 * bloque l'enregistrement, et un lecteur d'écran l'annonce (rôle `alert`). N'affiche rien tant
 * qu'il n'y a pas d'erreur.
 *
 * @param props - Voir {@link IRHFErrorProps}.
 * @returns L'alerte, ou rien.
 * @example
 * ```tsx
 * <RHFForm form={form} onSubmit={save}>
 *   <RHFError />
 *   …
 * </RHFForm>
 * ```
 * @since 0.3.0
 */
export function RHFError(props: IRHFErrorProps): ReactElement | null {
  const { errors, submitCount } = useFormState();
  const rootError = rootErrorOf(errors);
  const fieldErrors =
    props.showFieldErrors !== false && submitCount > 0 ? flattenErrors(errors) : [];
  if (!rootError && fieldErrors.length === 0) return null;

  return (
    <Alert severity="error" variant="outlined">
      <AlertTitle>{props.title ?? "Le formulaire contient des erreurs"}</AlertTitle>
      <RootMessage message={rootError?.message} />
      <FieldErrorList errors={fieldErrors} labels={props.fieldLabels ?? {}} />
      <ErrorReference requestId={rootError?.requestId} />
    </Alert>
  );
}
