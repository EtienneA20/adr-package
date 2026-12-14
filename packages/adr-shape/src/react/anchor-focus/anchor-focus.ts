import { valueOf } from "../../assert";
import { findPart, type IAnchorRef, type IPart, resolvePlacements } from "../../document";
import type { IAnchor } from "../../path";
import { ESelectionKind } from "../../selection";
import { applyToPoint } from "../../transform";
import { formatLength } from "../format-length";
import { fillTemplate } from "../locale-message";
import type { IShapeEditorStore } from "../shape-editor-store";

/**
 * Ancres d'une pièce dans l'ordre de parcours au clavier : contour extérieur, puis trous.
 *
 * @param part - Pièce.
 * @returns Les ancres.
 */
function partAnchors(part: IPart): readonly IAnchor[] {
  return [part.contour.outer, ...part.contour.holes].flatMap((path) => path.anchors);
}

/**
 * Annonce une ancre : son rang dans la pièce et sa position dans le document, dans l'unité
 * d'affichage (« Ancre 3 : x 12,5 mm, y 40 mm »). Une ancre absente n'est pas annoncée.
 *
 * @param store - Store de l'éditeur.
 * @param ref - Ancre.
 * @internal
 */
export function announceAnchor(store: IShapeEditorStore, ref: IAnchorRef): void {
  const { document } = store.getState().editor;
  const part = findPart(document, ref.partId);
  const anchors = partAnchors(part);
  const index = anchors.findIndex((anchor) => anchor.id === ref.anchorId);
  const anchor = anchors[index];
  if (!anchor) return;
  const world = applyToPoint(valueOf(resolvePlacements(document), part.id), anchor.position);
  const { decimalSeparator, announce } = store.locale;
  const format = (value: number): string =>
    formatLength(value, document.displayUnit, decimalSeparator);
  store.announce(
    fillTemplate(announce.anchor, { rank: index + 1, x: format(world.x), y: format(world.y) }),
  );
}

/**
 * Point de départ du parcours : dernière ancre sélectionnée, ou pièce sélectionnée seule.
 *
 * @param store - Store de l'éditeur.
 * @returns La pièce et l'ancre courante, ou `undefined` sans pièce à parcourir.
 */
function focusOrigin(
  store: IShapeEditorStore,
): { readonly partId: string; readonly anchorId?: string } | undefined {
  const { selection } = store.getState();
  const anchor = selection.filter((item) => item.kind === ESelectionKind.ANCHOR).at(-1);
  if (anchor) return { partId: anchor.partId, anchorId: anchor.anchorId };
  const [only] = selection;
  return selection.length === 1 && only?.kind === ESelectionKind.PART
    ? { partId: only.partId }
    : undefined;
}

/**
 * Sélectionne (et annonce) l'ancre suivante ou précédente de la pièce en cours : Tab parcourt
 * les ancres de la pièce sélectionnée puis rend la main à la page.
 *
 * @param store - Store de l'éditeur.
 * @param step - `1` pour la suivante, `-1` pour la précédente.
 * @returns Vrai si une ancre a été sélectionnée ; faux en bout de parcours ou sans pièce (la
 * touche garde alors son effet par défaut).
 * @internal
 */
export function stepAnchor(store: IShapeEditorStore, step: 1 | -1): boolean {
  const origin = focusOrigin(store);
  const part = store.getState().editor.document.parts.find(({ id }) => id === origin?.partId);
  if (!origin || !part) return false;
  const anchors = partAnchors(part);
  const current = anchors.findIndex((anchor) => anchor.id === origin.anchorId);
  const start = current === -1 && step === -1 ? anchors.length : current;
  const next = anchors[start + step];
  if (!next) return false;
  const ref = { partId: part.id, anchorId: next.id };
  store.setSelection([{ kind: ESelectionKind.ANCHOR, ...ref }]);
  announceAnchor(store, ref);
  return true;
}
