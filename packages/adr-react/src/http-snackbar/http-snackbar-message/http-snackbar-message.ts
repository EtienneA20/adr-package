import { isApiRequestError } from "@etiennea20/adr-misc/contract";

import type { HttpWriteMethod, HttpWriteOutcome } from "../../http-shared";

/** Texte d'une réussite quand le back n'envoie pas de message. */
const SUCCESS_FALLBACKS: Readonly<Record<HttpWriteMethod, string>> = {
  post: "Enregistrement réussi.",
  put: "Modification réussie.",
  patch: "Modification réussie.",
  delete: "Suppression réussie.",
};

const NETWORK_MESSAGE = "Le serveur n'a pas pu être joint. Réessayez.";
const UNEXPECTED_MESSAGE = "Une erreur inattendue s'est produite. Réessayez.";

/**
 * Lit une propriété d'une valeur de type inconnu.
 *
 * @param value - Valeur.
 * @param key - Propriété.
 * @returns La propriété, ou `undefined`.
 */
function read(value: unknown, key: string): unknown {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)[key]
    : undefined;
}

/**
 * Champ `message` d'un corps de réponse : un texte, ou la liste de textes de NestJS.
 *
 * @param body - Corps de la réponse.
 * @returns Le texte, ou `undefined` s'il est absent ou vide.
 */
function bodyMessage(body: unknown): string | undefined {
  const message = read(body, "message");
  const texts = (Array.isArray(message) ? message : [message]).filter(
    (text): text is string => typeof text === "string" && text.trim() !== "",
  );
  return texts.length > 0 ? texts.join(" ") : undefined;
}

/**
 * Texte d'un échec : message du back, sinon celui de l'erreur d'API (`detail`, puis `title`),
 * sinon un texte générique.
 *
 * @param error - Erreur de la requête.
 * @returns Le texte, ou `null` si l'échec ne doit pas s'afficher.
 */
function errorMessage(error: unknown): string | null {
  // Requête annulée par l'application : ce n'est pas un échec.
  if (read(error, "code") === "ERR_CANCELED") return null;
  if (isApiRequestError(error)) {
    // Problèmes par champ : déjà affichés sous les champs du formulaire.
    if (error.issues.length > 0) return null;
    return bodyMessage(read(read(error.cause, "response"), "data")) ?? error.message;
  }
  return read(error, "isAxiosError") === true ? NETWORK_MESSAGE : UNEXPECTED_MESSAGE;
}

/**
 * Texte affiché pour le résultat d'une écriture.
 *
 * @param outcome - Résultat de l'écriture.
 * @returns Le texte, ou `null` si rien ne doit s'afficher.
 * @internal
 */
export function httpSnackbarMessage(outcome: HttpWriteOutcome): string | null {
  if (!outcome.ok) return errorMessage(outcome.error);
  return bodyMessage(outcome.data) ?? SUCCESS_FALLBACKS[outcome.method];
}
