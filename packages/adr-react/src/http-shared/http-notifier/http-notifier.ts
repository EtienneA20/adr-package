import { type Context, createContext } from "react";

/**
 * Méthode HTTP d'une écriture.
 *
 * @internal
 */
export type HttpWriteMethod = "post" | "put" | "patch" | "delete";

/**
 * Résultat d'une écriture, transmis par les hooks `useHttp*` à la snackbar HTTP.
 *
 * @internal
 */
export type HttpWriteOutcome =
  | { ok: true; method: HttpWriteMethod; url: string; status: number; data: unknown }
  | { ok: false; method: HttpWriteMethod; url: string; error: unknown };

/**
 * Reçoit le résultat de chaque écriture.
 *
 * @internal
 */
export type HttpNotifier = (outcome: HttpWriteOutcome) => void;

const CONTEXT_KEY = Symbol.for("@etiennea20/adr-react/http-notifier");

/**
 * Contexte partagé par toutes les copies du module. En CommonJS, chaque sous-chemin embarque la
 * sienne : sans ce registre global, les hooks de `/fetch` ne verraient jamais le fournisseur de
 * `/http-snackbar`.
 *
 * @returns Le contexte, créé au premier appel.
 */
function sharedContext(): Context<HttpNotifier | undefined> {
  const registry = globalThis as { [CONTEXT_KEY]?: Context<HttpNotifier | undefined> };
  registry[CONTEXT_KEY] ??= createContext<HttpNotifier | undefined>(undefined);
  return registry[CONTEXT_KEY];
}

/**
 * Destinataire des résultats d'écriture, fourni par `HttpSnackbarProvider` et lu par les hooks
 * `useHttp*` (`undefined` : aucune snackbar).
 *
 * @internal
 */
export const HttpNotifierContext = sharedContext();
