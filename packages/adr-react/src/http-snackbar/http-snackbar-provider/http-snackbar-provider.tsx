import { type ReactElement, type ReactNode, useCallback, useMemo, useRef, useState } from "react";

import { type HttpNotifier, HttpNotifierContext } from "../../http-shared";
import { httpSnackbarMessage } from "../http-snackbar-message";
import { SnackbarContext } from "../snackbar-context";
import { closeItem, type ISnackbarItem, pushItem } from "../snackbar-queue";
import { SnackbarStack } from "../snackbar-stack";
import type { ISnackbarApi } from "../use-snackbar";

/**
 * Résultat d'une écriture, reçu par `getMessage` de {@link HttpSnackbarProvider} : réussite
 * (`ok: true`, statut et corps de la réponse) ou échec (`ok: false`, erreur).
 *
 * @example
 * ```ts
 * const getMessage = (outcome: HttpSnackbarOutcome) =>
 *   outcome.ok && outcome.url === "/connexion" ? "Bienvenue" : undefined;
 * ```
 * @since 0.9.0
 */
export type HttpSnackbarOutcome = Parameters<HttpNotifier>[0];

/**
 * Coin de l'écran où s'affichent les messages de {@link HttpSnackbarProvider}.
 *
 * @example
 * ```ts
 * const position: IHttpSnackbarPosition = { vertical: "top", horizontal: "center" };
 * ```
 * @since 0.9.0
 */
export interface IHttpSnackbarPosition {
  /** Haut ou bas de l'écran. */
  vertical: "top" | "bottom";
  /** Alignement horizontal sur grand écran (toute la largeur sur mobile). */
  horizontal: "left" | "center" | "right";
}

/**
 * Props de {@link HttpSnackbarProvider}.
 *
 * @example
 * ```tsx
 * const props: IHttpSnackbarProviderProps = { successDuration: 3000, children: <App /> };
 * ```
 * @since 0.9.0
 */
export interface IHttpSnackbarProviderProps {
  /** Application, ou partie de l'application, dont les écritures affichent un message. */
  children: ReactNode;
  /** Durée d'affichage d'une réussite, en millisecondes ; `null` : jusqu'à la fermeture. Par défaut 4000. */
  successDuration?: number | null | undefined;
  /** Durée d'affichage d'un échec, en millisecondes ; `null` : jusqu'à la fermeture. Par défaut 6000. */
  errorDuration?: number | null | undefined;
  /** Position des messages. Par défaut : en bas à droite. */
  position?: IHttpSnackbarPosition | undefined;
  /** Nombre de messages visibles en même temps. Par défaut 3. */
  maxVisible?: number | undefined;
  /**
   * Choisit le texte d'un résultat : un texte, `null` pour ne rien afficher, ou `undefined` pour
   * le texte par défaut (message du back, sinon texte générique).
   */
  getMessage?: ((outcome: HttpSnackbarOutcome) => string | null | undefined) | undefined;
  /** Nom du bouton de fermeture. Par défaut : « Fermer ». */
  closeLabel?: string | undefined;
}

const DEFAULT_POSITION: IHttpSnackbarPosition = { vertical: "bottom", horizontal: "right" };

/**
 * Pile des messages et ses commandes.
 *
 * @param maxVisible - Nombre de messages visibles en même temps.
 * @returns Les messages, `notify`, la fermeture et le retrait.
 */
function useSnackbarQueue(maxVisible: number): ISnackbarApi & {
  items: readonly ISnackbarItem[];
  close: (id: number) => void;
  remove: (id: number) => void;
} {
  const [items, setItems] = useState<readonly ISnackbarItem[]>([]);
  const lastId = useRef(0);
  const notify = useCallback<ISnackbarApi["notify"]>(
    (message, severity = "success") => {
      lastId.current += 1;
      const item: ISnackbarItem = { id: lastId.current, message, severity, open: true };
      setItems((current) => pushItem(current, item, maxVisible));
    },
    [maxVisible],
  );
  const close = useCallback((id: number) => {
    setItems((current) => closeItem(current, id));
  }, []);
  const remove = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);
  return { items, notify, close, remove };
}

/**
 * Affiche un message après chaque écriture des hooks `useHttpPost`, `useHttpPut`,
 * `useHttpPatch`, `useHttpDelete`, `useHttpCrud` et `useHttpCrudMutations` : vert pour une
 * réussite, rouge pour un échec.
 *
 * Le texte vient du back : champ `message` du corps, sinon `detail` puis `title` d'une erreur
 * d'API, sinon un texte générique (« Suppression réussie. »). Les lectures (`useHttpGet`…)
 * n'affichent rien, ni une erreur de validation qui porte sur des champs, déjà montrée par
 * `RHFForm`. Les messages s'empilent, et une réussite ne cache jamais un échec.
 *
 * À poser une fois, sous `AdrThemeProvider`, autour des composants qui écrivent. Pour une seule
 * écriture silencieuse, passer `snackbar: false` au hook. Si une entité a un champ `message`
 * métier (commentaire, notification), c'est lui qui s'afficherait : utiliser `getMessage` ou
 * `snackbar: false`. Ne pas l'utiliser pour une information à garder sous les yeux
 * (`ApiErrorAlert`).
 *
 * @param props - Voir {@link IHttpSnackbarProviderProps}.
 * @returns Les enfants et la pile de messages.
 * @example
 * ```tsx
 * <HttpProvider client={api}>
 *   <HttpSnackbarProvider>
 *     <App />
 *   </HttpSnackbarProvider>
 * </HttpProvider>
 * ```
 * @since 0.9.0
 */
export function HttpSnackbarProvider(props: IHttpSnackbarProviderProps): ReactElement {
  const { getMessage, successDuration = 4000, errorDuration = 6000 } = props;
  const { items, notify, close, remove } = useSnackbarQueue(props.maxVisible ?? 3);
  const api = useMemo<ISnackbarApi>(() => ({ notify }), [notify]);
  const notifier = useCallback<HttpNotifier>(
    (outcome) => {
      const custom = getMessage?.(outcome);
      const message = custom === undefined ? httpSnackbarMessage(outcome) : custom;
      if (message !== null) notify(message, outcome.ok ? "success" : "error");
    },
    [getMessage, notify],
  );
  return (
    <SnackbarContext.Provider value={api}>
      <HttpNotifierContext.Provider value={notifier}>{props.children}</HttpNotifierContext.Provider>
      <SnackbarStack
        items={items}
        origin={props.position ?? DEFAULT_POSITION}
        durations={{ success: successDuration, error: errorDuration }}
        closeLabel={props.closeLabel ?? "Fermer"}
        onClose={close}
        onExited={remove}
      />
    </SnackbarContext.Provider>
  );
}
