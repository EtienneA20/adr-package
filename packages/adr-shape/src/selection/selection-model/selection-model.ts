import type { IAnchorRef } from "../../document";
import type { EHandleSide } from "../../edit";
import type { ESelectionKind } from "../selection-kind";

/**
 * Élément sélectionné : une pièce, une ancre, une poignée ou le segment qui part d'une ancre.
 * Sérialisable, pour être gardé dans l'état de l'éditeur ou dans l'URL.
 *
 * @example
 * ```ts
 * const handle: SelectionItem = {
 *   kind: ESelectionKind.HANDLE,
 *   partId: "a",
 *   anchorId: "a2",
 *   side: EHandleSide.OUT,
 * };
 * ```
 * @since 0.1.0
 */
export type SelectionItem =
  | { readonly kind: typeof ESelectionKind.PART; readonly partId: string }
  | ({ readonly kind: typeof ESelectionKind.ANCHOR } & IAnchorRef)
  | ({ readonly kind: typeof ESelectionKind.HANDLE; readonly side: EHandleSide } & IAnchorRef)
  | ({ readonly kind: typeof ESelectionKind.SEGMENT } & IAnchorRef);

/**
 * Sélection : éléments sans doublon, dans l'ordre où ils ont été sélectionnés.
 *
 * @example
 * ```ts
 * const selection: Selection = [{ kind: ESelectionKind.PART, partId: "a" }];
 * ```
 * @since 0.1.0
 */
export type Selection = readonly SelectionItem[];
