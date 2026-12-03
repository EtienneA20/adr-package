import { useEffect } from "react";

/**
 * Demande confirmation avant de quitter la page (fermeture de l'onglet, rechargement, lien
 * externe) tant que `enabled` vaut `true`, avec la boîte de dialogue native du navigateur.
 *
 * À activer quand un formulaire contient des modifications non enregistrées
 * (`formState.isDirty`), ou passer `warnUnsavedChanges` au composant `RHFForm`. Ne couvre pas la
 * navigation interne d'une application monopage : la bloquer avec le routeur (`useBlocker` de
 * TanStack Router).
 *
 * @param enabled - Active l'avertissement.
 * @example
 * ```ts
 * const { isDirty, isSubmitSuccessful } = form.formState;
 * useUnsavedChangesWarning(isDirty && !isSubmitSuccessful);
 * ```
 * @since 0.3.0
 */
export function useUnsavedChangesWarning(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return undefined;
    const onBeforeUnload = (event: BeforeUnloadEvent): void => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [enabled]);
}
