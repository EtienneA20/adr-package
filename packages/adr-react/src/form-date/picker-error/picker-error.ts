/**
 * Message français d'une erreur de validation d'un sélecteur de MUI X (`onError`), affiché tant
 * que la saisie est incorrecte : la règle métier reste celle du schéma.
 *
 * @param reason - Raison renvoyée par le sélecteur (`invalidDate`, `minDate`…), ou `null`.
 * @returns Le message, ou `undefined` sans erreur.
 * @internal
 */
export function pickerErrorMessage(reason: string | null): string | undefined {
  if (reason === null) return undefined;
  const messages: Record<string, string> = {
    invalidDate: "Date invalide.",
    minDate: "Date antérieure à la date minimale.",
    maxDate: "Date postérieure à la date maximale.",
    disablePast: "La date ne peut pas être passée.",
    disableFuture: "La date ne peut pas être future.",
    minTime: "Heure antérieure à l'heure minimale.",
    maxTime: "Heure postérieure à l'heure maximale.",
    minutesStep: "Minutes non autorisées.",
    minDateTime: "Date et heure antérieures au minimum.",
    maxDateTime: "Date et heure postérieures au maximum.",
  };
  return messages[reason] ?? "Valeur invalide.";
}
