import { useEffect, useState } from "react";

/** Délai par défaut, adapté à une recherche au fil de la frappe. */
const DEFAULT_DELAY_MS = 300;

/**
 * Renvoie une valeur qui ne suit la valeur reçue qu'après un temps sans changement.
 *
 * À utiliser pour ne lancer une requête qu'une fois la saisie terminée (recherche au fil de la
 * frappe, filtre d'une liste) : la valeur affichée dans le champ reste immédiate, seule la
 * valeur retardée part au serveur.
 *
 * @typeParam T - Type de la valeur.
 * @param value - Valeur courante.
 * @param delayMs - Temps sans changement avant de suivre la valeur, en millisecondes. Par défaut 300.
 * @returns La dernière valeur stable.
 * @example
 * ```tsx
 * const [search, setSearch] = useState("");
 * const q = useDebouncedValue(search);
 * const books = useHttpGetList("/livres", { q, page: 1 });
 * ```
 * @since 0.3.0
 */
export function useDebouncedValue<T>(value: T, delayMs = DEFAULT_DELAY_MS): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(value);
    }, delayMs);
    return () => {
      clearTimeout(timer);
    };
  }, [value, delayMs]);
  return debounced;
}
