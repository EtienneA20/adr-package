import { useEffect, useState } from "react";
import { useFormState } from "react-hook-form";

/** Durée d'affichage de la coche. */
const SHOWN_MS = 1500;

/**
 * Indique qu'un envoi du formulaire englobant vient de réussir, pendant une courte durée. Suit la
 * fin d'un envoi, et non `isSubmitSuccessful` seul : un formulaire déjà envoyé qui s'affiche ne
 * confirme rien.
 *
 * @returns `true` juste après une réussite.
 * @internal
 */
export function useSubmitSuccess(): boolean {
  const { isSubmitting, isSubmitSuccessful } = useFormState();
  const [wasSubmitting, setWasSubmitting] = useState(isSubmitting);
  const [shown, setShown] = useState(false);
  if (wasSubmitting !== isSubmitting) {
    setWasSubmitting(isSubmitting);
    setShown(!isSubmitting && isSubmitSuccessful);
  }
  useEffect(() => {
    if (!shown) return undefined;
    const timer = setTimeout(() => {
      setShown(false);
    }, SHOWN_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [shown]);
  return shown;
}
