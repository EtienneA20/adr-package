import { EShapeCommandType } from "../../command";
import { createContour } from "../../create";
import { createPart, freePlacement } from "../../document";
import { normalizeOrientation, transformPath } from "../../edit";
import { pathBounds } from "../../measure";
import type { IPath } from "../../path";
import { ESelectionKind } from "../../selection";
import { translationMatrix } from "../../transform";
import { vec2 } from "../../vector";
import { EEditorTool } from "../editor-tool";
import { fillTemplate } from "../locale-message";
import { safeExecute } from "../safe-execute";
import type { IShapeEditorStore } from "../shape-editor-store";

/**
 * Ajoute au document la pièce qui vient d'être dessinée, la sélectionne, repasse à l'outil
 * Sélection et annonce la pièce. Son repère a pour origine le coin bas gauche de la forme.
 *
 * @param store - Store de l'éditeur.
 * @param path - Tracé fermé, dans le repère du document.
 * @param name - Nom de la pièce.
 * @param size - Dimensions annoncées.
 * @internal
 */
export function addShape(store: IShapeEditorStore, path: IPath, name: string, size: string): void {
  const { minX, minY } = pathBounds(path);
  const outer = transformPath(path, translationMatrix(-minX, -minY));
  const part = createPart(normalizeOrientation(createContour(outer)), {
    id: store.createId(),
    name,
    placement: freePlacement(vec2(minX, minY)),
  });
  const { actions, announce } = store.locale;
  safeExecute(store, { type: EShapeCommandType.ADD_PART, part }, { label: actions.addPart });
  store.setTool(EEditorTool.SELECT);
  store.setSelection([{ kind: ESelectionKind.PART, partId: part.id }]);
  store.announce(fillTemplate(announce.drawn, { name, size }));
}
