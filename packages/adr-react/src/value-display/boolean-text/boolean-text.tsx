import type { ReactElement, ReactNode } from "react";

/**
 * Props de {@link BooleanText}.
 *
 * @example
 * ```tsx
 * const props: IBooleanTextProps = { value: true, trueLabel: "Disponible", falseLabel: "Emprunté" };
 * ```
 * @since 0.3.0
 */
export interface IBooleanTextProps {
  /** Valeur à afficher ; `null` ou `undefined` affichent `fallback`. */
  value: boolean | null | undefined;
  /** Texte pour `true`. Par défaut : « Oui ». */
  trueLabel?: ReactNode;
  /** Texte pour `false`. Par défaut : « Non ». */
  falseLabel?: ReactNode;
  /** Contenu affiché sans valeur. Par défaut : « — ». */
  fallback?: ReactNode;
}

/**
 * Affiche un booléen en texte (« Oui » / « Non » ou des libellés métier), jamais par une
 * couleur ou une icône seule.
 *
 * À utiliser dans une fiche ou un tableau pour une valeur oui / non. Pour un état avec une
 * couleur : `StatusChip`.
 *
 * @param props - Voir {@link IBooleanTextProps}.
 * @returns Le texte.
 * @example
 * ```tsx
 * <BooleanText value={member.newsletter} trueLabel="Abonné" falseLabel="Non abonné" />
 * ```
 * @since 0.3.0
 */
export function BooleanText({
  value,
  trueLabel = "Oui",
  falseLabel = "Non",
  fallback = "—",
}: IBooleanTextProps): ReactElement {
  if (value === null || value === undefined) return <>{fallback}</>;
  return <>{value ? trueLabel : falseLabel}</>;
}
