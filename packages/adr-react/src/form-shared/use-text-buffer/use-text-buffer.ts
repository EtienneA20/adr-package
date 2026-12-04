import { useState } from "react";

/**
 * Saisie tampon d'un champ dont la valeur de formulaire n'est pas le texte saisi (nombre,
 * SIRET sans espaces) : le texte tapé est conservé tel quel pendant la saisie (pas de saut du
 * curseur), puis remis en forme à la sortie du champ.
 *
 * @internal
 */
export interface ITextBuffer {
  /** Texte affiché dans le champ. */
  text: string;
  /** Enregistre le texte saisi et renvoie la valeur correspondante. */
  change: (text: string) => void;
  /** Remet le texte en forme à partir de la valeur (sortie du champ). */
  commit: () => void;
}

/**
 * Tient le texte affiché d'un champ synchronisé avec sa valeur de formulaire.
 *
 * Si la valeur change de l'extérieur (réinitialisation, `setValue`), le texte est recalculé ;
 * sinon le texte tapé est gardé tel quel jusqu'à la sortie du champ.
 *
 * @typeParam TValue - Valeur du formulaire.
 * @param value - Valeur courante du formulaire.
 * @param toText - Texte affiché pour une valeur.
 * @param toValue - Valeur d'un texte saisi.
 * @param onValue - Reçoit la nouvelle valeur à chaque frappe.
 * @returns Le texte affiché et ses gestionnaires.
 * @internal
 */
export function useTextBuffer<TValue>(
  value: TValue,
  toText: (value: TValue) => string,
  toValue: (text: string) => TValue,
  onValue: (value: TValue) => void,
): ITextBuffer {
  const [text, setText] = useState(() => toText(value));
  const [lastValue, setLastValue] = useState(value);
  // Valeur modifiée de l'extérieur : recalculer le texte pendant le rendu (pas d'effet).
  if (!Object.is(lastValue, value)) {
    setLastValue(value);
    if (!Object.is(toValue(text), value)) setText(toText(value));
  }
  return {
    text,
    change: (next) => {
      const nextValue = toValue(next);
      setText(next);
      setLastValue(nextValue);
      onValue(nextValue);
    },
    commit: () => {
      setText(toText(value));
    },
  };
}
