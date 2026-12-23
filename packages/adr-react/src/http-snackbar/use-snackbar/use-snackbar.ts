import { invariant } from "@etiennea20/adr-misc";
import { useContext } from "react";

import { SnackbarContext } from "../snackbar-context";

/**
 * Sens d'un message : réussite (vert) ou échec (rouge).
 *
 * @example
 * ```ts
 * const severity: SnackbarSeverity = response.ok ? "success" : "error";
 * ```
 * @since 0.9.0
 */
export type SnackbarSeverity = "success" | "error";

/**
 * Commandes renvoyées par {@link useSnackbar}.
 *
 * @example
 * ```ts
 * const { notify }: ISnackbarApi = useSnackbar();
 * ```
 * @since 0.9.0
 */
export interface ISnackbarApi {
  /** Affiche un message. Sans `severity`, c'est une réussite. Fonction stable entre les rendus. */
  notify: (message: string, severity?: SnackbarSeverity) => void;
}

/**
 * Affiche un message dans la snackbar du `HttpSnackbarProvider`, sans requête des hooks
 * `useHttp*`.
 *
 * À utiliser pour une action qui n'y passe pas : copie, import local, `useApiMutation`. Les
 * écritures `useHttpPost`, `useHttpPut`, `useHttpPatch`, `useHttpDelete` et `useHttpCrud`
 * affichent déjà leur message.
 *
 * @returns Les commandes, voir {@link ISnackbarApi}.
 * @throws {@link Error} Si aucun `HttpSnackbarProvider` n'englobe le composant.
 * @example
 * ```tsx
 * const { notify } = useSnackbar();
 * <Button onClick={() => notify("Catalogue importé")}>Importer</Button>;
 * ```
 * @since 0.9.0
 */
export function useSnackbar(): ISnackbarApi {
  const api = useContext(SnackbarContext);
  invariant(api, "useSnackbar doit être utilisé dans un HttpSnackbarProvider.");
  return api;
}
