import { isEqual } from "@etiennea20/adr-misc";
import { useCallback, useEffect, useState } from "react";
import {
  type DefaultValues,
  type FieldValues,
  type Path,
  type UseFormReturn,
  useForm,
  useWatch,
} from "react-hook-form";

/**
 * Options de {@link useListState}.
 *
 * @typeParam TFilters - Valeurs du formulaire de filtres.
 * @example
 * ```ts
 * const options: IUseListStateOptions<IBookFilters> = {
 *   defaults: { q: "", status: "all", sort: "newest" },
 *   debounce: { q: 300 },
 * };
 * ```
 * @since 0.4.0
 */
export interface IUseListStateOptions<TFilters extends FieldValues> {
  /** Valeurs des filtres sans filtrage : valeurs de départ du formulaire et de `reset()`. */
  defaults: TFilters;
  /**
   * Délai d'application de certains filtres, en millisecondes, par nom de champ (premier
   * niveau). Par exemple `{ q: 300 }` : la recherche n'est appliquée qu'après une pause de
   * saisie, les autres filtres le sont tout de suite.
   */
  debounce?: Readonly<Partial<Record<keyof TFilters & string, number>>> | undefined;
}

/**
 * État d'une liste filtrée renvoyé par {@link useListState}.
 *
 * @typeParam TFilters - Valeurs du formulaire de filtres.
 * @example
 * ```ts
 * const { form, filters, page, setPage }: IListState<IBookFilters> = useListState({ defaults });
 * ```
 * @since 0.4.0
 */
export interface IListState<TFilters extends FieldValues> {
  /** Formulaire react-hook-form des filtres, à passer aux champs (`control`) ou à `RHFForm`. */
  form: UseFormReturn<TFilters>;
  /** Filtres appliqués : valeurs du formulaire, champs retardés compris une fois leur délai écoulé. */
  filters: TFilters;
  /** Page courante, à partir de 1 ; revient à 1 dès que les filtres appliqués changent. */
  page: number;
  /** Change de page (sans effet sur les filtres). */
  setPage: (page: number) => void;
  /** Les filtres appliqués diffèrent-ils de `defaults` (message de liste vide, bouton de réinitialisation). */
  hasActiveFilters: boolean;
  /** Remet le formulaire à `defaults`, applique aussitôt les filtres et revient à la page 1. */
  reset: () => void;
}

function pickDelayed<TFilters extends FieldValues>(
  values: TFilters,
  delays: Readonly<Record<string, number>>,
): Partial<TFilters> {
  const entries = Object.keys(delays).map((key) => [key, values[key] as unknown]);
  return Object.fromEntries(entries) as Partial<TFilters>;
}

/**
 * Valeurs des champs retardés : chaque changement d'un champ relance son minuteur, une remise
 * à zéro du formulaire (`reset`) s'applique sans attendre. Suivre les évènements du formulaire
 * (et non les rendus) évite qu'un rendu sans rapport ne repousse l'application d'un filtre.
 *
 * @param form - Formulaire des filtres.
 * @param defaults - Valeurs de départ.
 * @param delaysKey - Délais par champ, sérialisés en JSON (un objet littéral change à chaque rendu).
 * @returns Les valeurs appliquées des champs retardés.
 */
function useDelayedFields<TFilters extends FieldValues>(
  form: UseFormReturn<TFilters>,
  defaults: TFilters,
  delaysKey: string,
): Partial<TFilters> {
  const [applied, setApplied] = useState(() =>
    pickDelayed(defaults, JSON.parse(delaysKey) as Record<string, number>),
  );
  useEffect(() => {
    const delays = JSON.parse(delaysKey) as Record<string, number>;
    const timers = new Map<string, ReturnType<typeof setTimeout>>();
    const subscription = form.watch((_values, { name }) => {
      const key = name?.split(".")[0];
      if (key === undefined) {
        timers.forEach(clearTimeout);
        timers.clear();
        setApplied(pickDelayed(form.getValues(), delays));
        return;
      }
      const delay = delays[key];
      if (delay === undefined) return;
      clearTimeout(timers.get(key));
      timers.set(
        key,
        setTimeout(() => {
          timers.delete(key);
          setApplied((current) => ({ ...current, [key]: form.getValues(key as Path<TFilters>) }));
        }, delay),
      );
    });
    return () => {
      subscription.unsubscribe();
      timers.forEach(clearTimeout);
    };
  }, [form, delaysKey]);
  return applied;
}

/**
 * État d'une liste filtrée sans routeur : formulaire de filtres (react-hook-form), filtres
 * appliqués avec un délai par champ (recherche au fil de la frappe), page qui revient à 1 quand
 * les filtres changent, et réinitialisation.
 *
 * À utiliser pour une barre de filtres au-dessus d'une liste dont l'état n'a pas besoin d'être
 * dans l'URL ; traduire ensuite `filters` et `page` en requête de liste (`defineSortOptions`
 * d'adr-misc pour le tri). Pour un état partageable par lien, préférer `useUrlListQuery`.
 *
 * @typeParam TFilters - Valeurs du formulaire de filtres.
 * @param options - Voir {@link IUseListStateOptions}.
 * @returns Le formulaire, les filtres appliqués, la page et `reset`. Voir {@link IListState}.
 * @example
 * ```tsx
 * const DEFAULTS = { q: "", status: "all", sort: "newest" } satisfies IBookFilters;
 *
 * function Books() {
 *   const list = useListState({ defaults: DEFAULTS, debounce: { q: 300 } });
 *   const books = useHttpGetList<IBook>("/livres", toBookListQuery(list.filters, list.page));
 *   return (
 *     <>
 *       <RHFFormProvider form={list.form}>
 *         <RHFTextField name="q" label="Rechercher" />
 *       </RHFFormProvider>
 *       <BookList books={books.data?.items ?? []} />
 *       <Pagination count={books.data?.pageCount ?? 1} page={list.page}
 *         onChange={(_event, page) => list.setPage(page)} />
 *     </>
 *   );
 * }
 * ```
 * @since 0.4.0
 */
export function useListState<TFilters extends FieldValues>(
  options: IUseListStateOptions<TFilters>,
): IListState<TFilters> {
  const { defaults, debounce = {} } = options;
  const form = useForm<TFilters>({ defaultValues: defaults as DefaultValues<TFilters> });
  const watched = useWatch({ control: form.control }) as Partial<TFilters>;
  const values = { ...defaults, ...watched };
  const delayed = useDelayedFields(form, defaults, JSON.stringify(debounce));
  const filters = { ...values, ...delayed };

  const [pageState, setPageState] = useState({ filters, page: 1 });
  const page = isEqual(pageState.filters, filters) ? pageState.page : 1;
  const setPage = (next: number): void => {
    setPageState({ filters, page: next });
  };
  const reset = useCallback(() => {
    form.reset(defaults);
    setPageState({ filters: defaults, page: 1 });
  }, [form, defaults]);

  return {
    form,
    filters,
    page,
    setPage,
    hasActiveFilters: !isEqual(filters, defaults),
    reset,
  };
}
