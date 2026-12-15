import { useCallback, useEffect, useMemo, useState } from "react";

import {
  configuratorStatus,
  createConfiguratorState,
  EStepStatus,
  goToStep,
  type IConfiguratorDraft,
  isConfiguratorComplete,
  type IConfiguratorState,
  type IConfiguratorStep,
  type IStepStatus,
  nextStep,
  parseDraft,
  previousStep,
  serializeDraft,
} from "../../configurator";
import type { IShapeDocument } from "../../document";
import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IDraftStorage } from "../draft-storage";
import type { IShapeEditorStore } from "../shape-editor-store";
import { useShapeEditor } from "../use-shape-editor";
import { useShapeEditorStore } from "../use-shape-editor-store";

/** Délai par défaut entre la dernière modification et l'enregistrement du brouillon (ms). */
const DEFAULT_SAVE_DELAY_MS = 500;

/**
 * Brouillon d'un configurateur : où l'enregistrer et comment relire son document.
 *
 * @example
 * ```ts
 * const draft: IConfiguratorDraftOptions = {
 *   storage: createLocalStorageDraft("configurateur"),
 *   parseDocument: parseShapeDocument,
 * };
 * ```
 * @since 0.1.0
 */
export interface IConfiguratorDraftOptions {
  /** Stockage fourni par l'application. */
  readonly storage: IDraftStorage;
  /**
   * Lecture validée du document relu (`parseShapeDocument` de `@etiennea20/adr-shape/schema`) :
   * le texte stocké n'est pas fiable.
   */
  readonly parseDocument: (input: unknown) => IShapeDocument;
  /** Délai entre la dernière modification et l'enregistrement (ms). Par défaut 500. */
  readonly saveDelayMs?: number;
}

/**
 * Options de {@link useConfigurator}.
 *
 * @example
 * ```ts
 * const options: IUseConfiguratorOptions = { onComplete: (document) => order(document) };
 * ```
 * @since 0.1.0
 */
export interface IUseConfiguratorOptions {
  /** Brouillon : relu au montage, puis enregistré après chaque modification. */
  readonly draft?: IConfiguratorDraftOptions;
  /** Appelé quand la dernière étape est validée et que toutes les étapes sont valides. */
  readonly onComplete?: (document: IShapeDocument) => void;
}

/**
 * Résultat de {@link useConfigurator}.
 *
 * @example
 * ```tsx
 * const { statuses, active, next, previous }: IUseConfiguratorResult = useConfigurator(steps);
 * ```
 * @since 0.1.0
 */
export interface IUseConfiguratorResult {
  /** Statut des étapes affichées, dans l'ordre. */
  readonly statuses: readonly IStepStatus[];
  /** Étape courante (absente seulement si aucune étape n'est affichée). */
  readonly active: IStepStatus | undefined;
  /** Position de l'étape courante dans `statuses` (-1 sans étape affichée). */
  readonly activeIndex: number;
  /** Toutes les étapes affichées sont validées et inchangées depuis. */
  readonly complete: boolean;
  /** Les problèmes de l'étape courante sont à afficher : un passage à la suite a été refusé. */
  readonly showIssues: boolean;
  /** Le brouillon est en cours de lecture : l'interface peut attendre avant d'afficher. */
  readonly restoring: boolean;
  /** Un brouillon a été repris. */
  readonly restored: boolean;
  /** État sérialisable du configurateur. */
  readonly state: IConfiguratorState;
  /** Valide l'étape courante et ouvre la suivante ; `false` si elle a des problèmes. */
  readonly next: () => boolean;
  /** Revient à l'étape précédente, sans validation. */
  readonly previous: () => void;
  /** Ouvre une étape atteignable ; `false` si elle ne l'est pas. */
  readonly goTo: (stepId: string) => boolean;
  /** Efface le brouillon enregistré (configuration terminée ou abandonnée). */
  readonly discardDraft: () => Promise<void>;
}

/**
 * Relit un brouillon, ou rien s'il est illisible ou d'un autre format.
 *
 * @param text - Texte relu.
 * @param parseDocument - Lecture validée du document.
 * @returns Le brouillon, ou `undefined`.
 */
function readDraft(
  text: string | undefined,
  parseDocument: (input: unknown) => IShapeDocument,
): IConfiguratorDraft | undefined {
  if (text === undefined) return undefined;
  try {
    return parseDraft(text, parseDocument);
  } catch {
    return undefined;
  }
}

/**
 * Reprise du brouillon au montage, puis enregistrement retardé après chaque modification.
 *
 * @param store - Store de l'éditeur.
 * @param state - État du configurateur.
 * @param setState - Change l'état.
 * @param options - Brouillon.
 * @returns La reprise en cours, la reprise réussie et l'effacement du brouillon.
 */
function useDraft(
  store: IShapeEditorStore,
  state: IConfiguratorState,
  setState: (state: IConfiguratorState) => void,
  options: IConfiguratorDraftOptions | undefined,
): { restoring: boolean; restored: boolean; discard: () => Promise<void> } {
  const [restoring, setRestoring] = useState(options !== undefined);
  const [restored, setRestored] = useState(false);
  const document = useShapeEditor((current) => current.editor.document);
  const storage = options?.storage;
  const parseDocument = options?.parseDocument;
  useEffect(() => {
    if (!storage || !parseDocument) return undefined;
    let cancelled = false;
    const finish = (text: string | undefined): void => {
      if (cancelled) return;
      const draft = readDraft(text, parseDocument);
      if (draft) {
        store.replaceDocument(draft.document);
        setState(draft.state);
        setRestored(true);
      }
      setRestoring(false);
    };
    storage.load().then(finish, () => {
      finish(undefined);
    });
    return () => {
      cancelled = true;
    };
  }, [storage, parseDocument, store, setState]);
  const delay = options?.saveDelayMs ?? DEFAULT_SAVE_DELAY_MS;
  useEffect(() => {
    if (!storage || restoring) return undefined;
    const timer = setTimeout(() => {
      const text = serializeDraft({ document, state, savedAt: new Date().toISOString() });
      // Un stockage en échec ne doit pas interrompre la configuration : le brouillon est perdu.
      storage.save(text).catch(() => undefined);
    }, delay);
    return () => {
      clearTimeout(timer);
    };
  }, [storage, restoring, document, state, delay]);
  const discard = useCallback(async () => {
    await storage?.clear();
    setRestored(false);
  }, [storage]);
  return { restoring, restored, discard };
}

/**
 * Moteur headless d'un configurateur par étapes, au-dessus de l'éditeur : statut de chaque
 * étape (suivi du document, annulation comprise), navigation libre vers les étapes validées,
 * validation au passage à l'étape suivante et brouillon repris au retour de l'utilisateur.
 * L'interface (stepper, boutons) est libre ; `ConfiguratorStepper` de
 * `@etiennea20/adr-shape/mui` en fournit une.
 *
 * @param steps - Étapes, dans l'ordre (référence stable : `useMemo` ou constante).
 * @param options - Brouillon et fin de configuration.
 * @returns Les statuts, l'étape courante et la navigation.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider` ; erreurs de
 * `createConfiguratorState` pour des étapes invalides.
 * @example
 * ```tsx
 * const draft = useMemo(
 *   () => ({ storage: createLocalStorageDraft("plaque"), parseDocument: parseShapeDocument }),
 *   [],
 * );
 * const { active, next, previous, showIssues } = useConfigurator(STEPS, { draft });
 * ```
 * @since 0.1.0
 */
export function useConfigurator(
  steps: readonly IConfiguratorStep[],
  options: IUseConfiguratorOptions = {},
): IUseConfiguratorResult {
  const store = useShapeEditorStore();
  const document = useShapeEditor((current) => current.editor.document);
  const [state, setState] = useState(() => createConfiguratorState(steps, document));
  const [attempted, setAttempted] = useState<string | undefined>(undefined);
  const { restoring, restored, discard } = useDraft(store, state, setState, options.draft);
  const statuses = useMemo(
    () => configuratorStatus(steps, state, document),
    [steps, state, document],
  );
  const activeIndex = statuses.findIndex(({ active }) => active);
  const active = statuses[activeIndex];
  const { onComplete } = options;
  const activeId = active?.step.id;
  const isLast = activeIndex === statuses.length - 1;
  const next = useCallback((): boolean => {
    const current = store.getState().editor.document;
    try {
      const following = nextStep(steps, state, current);
      setState(following);
      setAttempted(undefined);
      if (isLast && isConfiguratorComplete(steps, following, current)) onComplete?.(current);
      return true;
    } catch (error) {
      if (!(error instanceof ShapeError) || error.code !== EShapeErrorCode.STEP_INVALID)
        throw error;
      setAttempted(activeId);
      return false;
    }
  }, [store, steps, state, isLast, activeId, onComplete]);
  const previous = useCallback(() => {
    setState(previousStep(steps, state, store.getState().editor.document));
  }, [store, steps, state]);
  const goTo = useCallback(
    (stepId: string): boolean => {
      const target = statuses.find(({ step }) => step.id === stepId);
      if (!target?.reachable) return false;
      setState(goToStep(steps, state, store.getState().editor.document, stepId));
      return true;
    },
    [store, steps, state, statuses],
  );
  return {
    statuses,
    active,
    activeIndex,
    complete: statuses.length > 0 && statuses.every(({ status }) => status === EStepStatus.VALID),
    showIssues: active !== undefined && attempted === active.step.id && active.issues.length > 0,
    restoring,
    restored,
    state,
    next,
    previous,
    goTo,
    discardDraft: discard,
  };
}
