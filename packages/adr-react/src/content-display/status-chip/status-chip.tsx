import { Chip, type ChipProps } from "@mui/material";
import type { ReactElement } from "react";

/**
 * Présentation d'un état dans {@link StatusChip}.
 *
 * @example
 * ```ts
 * const loaned: IStatusAppearance = { label: "Emprunté", color: "warning" };
 * ```
 * @since 0.3.0
 */
export interface IStatusAppearance {
  /** Libellé affiché (toujours présent : la couleur seule ne suffit pas). */
  label: string;
  /** Couleur MUI de la pastille. Par défaut : `default` (neutre). */
  color?: ChipProps["color"];
}

/**
 * Props de {@link StatusChip}.
 *
 * @typeParam TStatus - Valeurs possibles de l'état.
 * @example
 * ```tsx
 * const props: IStatusChipProps<"available" | "loaned"> = { status: "loaned", statuses: BOOK_STATUSES };
 * ```
 * @since 0.3.0
 */
export interface IStatusChipProps<TStatus extends string> {
  /** État à afficher ; un état absent de `statuses` est affiché tel quel, en neutre. */
  status: TStatus | null | undefined;
  /** Libellé et couleur de chaque état. */
  statuses: Readonly<Record<TStatus, IStatusAppearance>>;
  /** Variante de la pastille. Par défaut : `outlined` (plein pour un état qui demande une action). */
  variant?: ChipProps["variant"];
  /** Taille de la pastille. Par défaut : `small`. */
  size?: ChipProps["size"];
}

/**
 * Pastille d'état (statut d'un livre, d'un prêt) : libellé lisible et couleur cohérente partout
 * à partir d'une seule table `statuses`, typée par les valeurs possibles.
 *
 * À utiliser dans un tableau, une fiche ou une carte pour un état énuméré (souvent un `enum` du
 * contrat de liste). La couleur complète le libellé, elle ne le remplace jamais.
 *
 * @typeParam TStatus - Valeurs possibles de l'état.
 * @param props - Voir {@link IStatusChipProps}.
 * @returns La pastille, ou « — » sans état.
 * @example
 * ```tsx
 * const BOOK_STATUSES = { available: { label: "Disponible", color: "success" }, loaned: { label: "Emprunté", color: "warning" } } as const;
 * <StatusChip status={book.status} statuses={BOOK_STATUSES} />
 * ```
 * @since 0.3.0
 */
export function StatusChip<TStatus extends string>({
  status,
  statuses,
  variant = "outlined",
  size = "small",
}: IStatusChipProps<TStatus>): ReactElement {
  if (status === null || status === undefined) return <>—</>;
  const appearance = (statuses as Partial<Record<string, IStatusAppearance>>)[status];
  return (
    <Chip
      label={appearance?.label ?? status}
      color={appearance?.color ?? "default"}
      variant={variant}
      size={size}
    />
  );
}
