import type { BaseSyntheticEvent } from "react";

/**
 * Mode d'un formulaire : `edit` (saisie) ou `view` (consultation : tous les champs en lecture
 * seule, boutons d'envoi et de réinitialisation masqués).
 *
 * @example
 * ```tsx
 * const mode: RHFFormMode = canEdit ? "edit" : "view";
 * <RHFForm form={form} onSubmit={save} mode={mode}>…</RHFForm>;
 * ```
 * @since 0.3.0
 */
export type RHFFormMode = "edit" | "view";

/**
 * Valeurs par défaut appliquées à tous les champs d'un `RHFFormProvider` ou d'un `RHFForm`. Une
 * prop passée à un champ l'emporte toujours sur la valeur par défaut.
 *
 * @example
 * ```tsx
 * <RHFForm form={form} onSubmit={save} fieldDefaults={{ size: "small", variant: "filled" }}>
 *   …
 * </RHFForm>;
 * ```
 * @since 0.3.0
 */
export interface IRHFFieldDefaults {
  /** Taille MUI des champs. */
  size?: "small" | "medium" | undefined;
  /** Variante MUI des champs de saisie (texte, listes, dates). */
  variant?: "outlined" | "filled" | "standard" | undefined;
  /** Occupe toute la largeur disponible. Par défaut `true`. */
  fullWidth?: boolean | undefined;
  /** Désactive tous les champs (leurs valeurs ne sont plus soumises). */
  disabled?: boolean | undefined;
  /** Rend tous les champs non modifiables (le mode `view` le fait aussi). */
  readOnly?: boolean | undefined;
}

/**
 * Options du brouillon auto-sauvegardé d'un formulaire : les valeurs saisies sont gardées dans
 * le stockage du navigateur pendant la saisie, proposées à la restauration au retour sur la page
 * (`RHFDraftAlert`) et effacées après un envoi réussi.
 *
 * @example
 * ```tsx
 * <RHFForm form={form} onSubmit={save} draft={{ key: "nouveau-livre" }}>
 *   <RHFDraftAlert />
 *   …
 * </RHFForm>;
 * ```
 * @since 0.3.0
 */
export interface IRHFFormDraftOptions {
  /** Clé du brouillon, unique dans l'application (`"livre-42"`). Préfixée par `adr-draft:`. */
  key: string;
  /**
   * `prompt` (par défaut) : le brouillon retrouvé attend que l'utilisateur choisisse de le
   * restaurer ; `auto` : il est restauré dès l'affichage du formulaire.
   */
  restore?: "prompt" | "auto" | undefined;
  /** Délai d'attente après la dernière saisie avant l'enregistrement, en millisecondes. Par défaut 500. */
  debounceMs?: number | undefined;
  /** Stockage utilisé. Par défaut `window.localStorage` (`sessionStorage` pour un onglet). */
  storage?: Storage | undefined;
}

/**
 * Brouillon retrouvé dans le stockage, en attente d'une décision de l'utilisateur.
 *
 * @example
 * ```tsx
 * const { pendingDraft } = useRHFFormContext();
 * pendingDraft?.restore();
 * ```
 * @since 0.3.0
 */
export interface IRHFPendingDraft {
  /** Date de l'enregistrement du brouillon (ISO 8601). */
  savedAt: string;
  /** Remplace les valeurs du formulaire par celles du brouillon. */
  restore: () => void;
  /** Supprime le brouillon sans le restaurer. */
  discard: () => void;
}

/**
 * Contexte d'un `RHFFormProvider`, lu par les champs, les boutons, `RHFError` et
 * `RHFDraftAlert` avec `useRHFFormContext`.
 *
 * @example
 * ```tsx
 * const { mode, submit } = useRHFFormContext();
 * <Button onClick={() => void submit()} disabled={mode === "view"}>Enregistrer</Button>;
 * ```
 * @since 0.3.0
 */
export interface IRHFFormContext {
  /** Mode du formulaire. `edit` hors d'un `RHFFormProvider`. */
  mode: RHFFormMode;
  /** Valeurs par défaut des champs. */
  fieldDefaults: IRHFFieldDefaults;
  /** Brouillon retrouvé, en attente de restauration ; `undefined` sinon. */
  pendingDraft: IRHFPendingDraft | undefined;
  /**
   * Valide puis soumet le formulaire (comme le bouton d'envoi), par exemple depuis un bouton
   * placé hors de l'élément `<form>`. Sans effet hors d'un `RHFFormProvider`.
   */
  submit: (event?: BaseSyntheticEvent) => Promise<void>;
  /**
   * Enregistre le libellé d'un champ (utilisé par `RHFError`). Appelé par `useFormField`.
   *
   * @returns La fonction qui retire l'enregistrement.
   */
  registerField: (name: string, label: string) => () => void;
  /** Libellé enregistré pour un chemin de champ, s'il y en a un. */
  fieldLabel: (name: string) => string | undefined;
}
