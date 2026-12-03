import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { frFR } from "@mui/x-date-pickers/locales";
// Extension explicite : dayjs n'a pas de carte `exports`, la résolution ESM stricte l'exige.
import "dayjs/locale/fr.js";
import type { ReactElement, ReactNode } from "react";

/**
 * Props de {@link DateLocalizationProvider}.
 *
 * @example
 * ```tsx
 * const props: IDateLocalizationProviderProps = { children: <App /> };
 * ```
 * @since 0.3.0
 */
export interface IDateLocalizationProviderProps {
  /** Composants qui utilisent les sélecteurs de date de MUI. */
  children: ReactNode;
}

/** Textes français des sélecteurs (boutons, noms des sections, annonces). */
const FRENCH_TEXTS = frFR.components.MuiLocalizationProvider.defaultProps.localeText;

/**
 * Configure les sélecteurs de date de MUI X en français avec dayjs : format JJ/MM/AAAA, semaine
 * commençant le lundi, 24 heures, textes et annonces des lecteurs d'écran en français.
 *
 * Les champs de date du package (`RHFDatePickerField`…) l'incluent déjà : ce fournisseur ne sert
 * qu'à utiliser directement les composants de `@mui/x-date-pickers` (calendrier, horloge) avec
 * les mêmes réglages. À placer une fois, autour de l'application ou de la page.
 *
 * @param props - Voir {@link IDateLocalizationProviderProps}.
 * @returns Les enfants, avec la localisation des dates.
 * @example
 * ```tsx
 * <DateLocalizationProvider>
 *   <DateCalendar />
 * </DateLocalizationProvider>
 * ```
 * @since 0.3.0
 */
export function DateLocalizationProvider({
  children,
}: IDateLocalizationProviderProps): ReactElement {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="fr" localeText={FRENCH_TEXTS}>
      {children}
    </LocalizationProvider>
  );
}
