import { createContext, type ReactElement, type ReactNode, useContext } from "react";

import type { IShapeUiLocale } from "../shape-ui-locale";
import { SHAPE_UI_LOCALE_FR } from "../shape-ui-locale-fr";

/** Locale lue par les composants de `/mui` ; française sans fournisseur. */
const ShapeUiLocaleContext = createContext<IShapeUiLocale>(SHAPE_UI_LOCALE_FR);

/**
 * Props de {@link ShapeUiLocaleProvider}.
 *
 * @example
 * ```tsx
 * const props: IShapeUiLocaleProviderProps = { locale: SHAPE_UI_LOCALE_EN, children: null };
 * ```
 * @since 0.1.0
 */
export interface IShapeUiLocaleProviderProps {
  /** Textes de l'interface (voir `mergeShapeUiLocale` pour une surcharge partielle). */
  readonly locale: IShapeUiLocale;
  /** Composants de `/mui` qui affichent ces textes. */
  readonly children?: ReactNode;
}

/**
 * Fournit la locale des composants de `/mui` (panneaux, barre d'outils, configurateur) placés
 * hors d'un `ShapeEditor`, qui la fournit lui-même. Sans fournisseur, les textes sont en
 * français.
 *
 * @param props - Locale et contenu.
 * @returns Le contenu, sous la locale donnée.
 * @example
 * ```tsx
 * <ShapeUiLocaleProvider locale={SHAPE_UI_LOCALE_EN}>
 *   <DimensionPanel />
 * </ShapeUiLocaleProvider>;
 * ```
 * @since 0.1.0
 */
export function ShapeUiLocaleProvider({
  locale,
  children,
}: IShapeUiLocaleProviderProps): ReactElement {
  return <ShapeUiLocaleContext.Provider value={locale}>{children}</ShapeUiLocaleContext.Provider>;
}

/**
 * Lit la locale des composants de `/mui`, pour un composant de l'application qui s'affiche
 * avec eux (un panneau maison dans la même langue).
 *
 * @returns La locale du `ShapeUiLocaleProvider` (ou du `ShapeEditor`) le plus proche, sinon
 *   `SHAPE_UI_LOCALE_FR`.
 * @example
 * ```tsx
 * const locale = useShapeUiLocale();
 * return <h2>{locale.parts.title}</h2>;
 * ```
 * @since 0.1.0
 */
export function useShapeUiLocale(): IShapeUiLocale {
  return useContext(ShapeUiLocaleContext);
}
