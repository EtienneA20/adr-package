import { fireEvent, render, screen } from "@testing-library/react";
import { type ReactNode, useRef } from "react";
import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { ESelectionKind } from "../../selection";
import { twoPartDocument } from "../../test-utils";
import { EEditorTool } from "../editor-tool";
import { ShapeEditorProvider } from "../shape-editor-provider";
import { createShapeEditorStore, type IShapeEditorStore } from "../shape-editor-store";
import { EShortcutAction } from "../shortcut-action";
import type { IShortcutBindings } from "../shortcut-bindings";
import { useShortcuts } from "./use-shortcuts";

/**
 * Zone focalisable qui reçoit les raccourcis, avec un champ de saisie.
 *
 * @param props - Liaisons et contenu.
 * @param props.bindings - Liaisons.
 * @param props.attached - Faux pour ne pas relier la référence.
 * @returns La zone.
 */
function Surface({
  bindings,
  attached = true,
}: {
  readonly bindings?: Partial<IShortcutBindings>;
  readonly attached?: boolean;
}): ReactNode {
  const ref = useRef<HTMLDivElement>(null);
  useShortcuts(ref, bindings);
  return (
    <div ref={attached ? ref : undefined} role="toolbar" aria-label="Éditeur" tabIndex={0}>
      <input aria-label="Cote" />
    </div>
  );
}

/**
 * Rend la zone sous un store.
 *
 * @param store - Store.
 * @param bindings - Liaisons.
 * @returns Le résultat du rendu.
 */
function renderSurface(store: IShapeEditorStore, bindings?: Partial<IShortcutBindings>) {
  return render(
    <ShapeEditorProvider store={store}>
      <Surface bindings={bindings} />
    </ShapeEditorProvider>,
  );
}

describe("useShortcuts", () => {
  it("exécute l'action et empêche l'effet par défaut de la touche", () => {
    const store = createShapeEditorStore(twoPartDocument());
    store.execute({ type: EShapeCommandType.RENAME_PART, partId: "a", name: "Base" });
    renderSurface(store);
    const surface = screen.getByRole("toolbar", { name: "Éditeur" });
    expect(fireEvent.keyDown(surface, { key: "z", ctrlKey: true })).toBe(false);
    expect(store.getState().editor.history.past).toHaveLength(0);
    expect(fireEvent.keyDown(surface, { key: "m" })).toBe(false);
    expect(store.getState().tool).toBe(EEditorTool.DIMENSION);
  });

  it("laisse passer une touche sans action, ou non consommée", () => {
    const store = createShapeEditorStore(twoPartDocument());
    renderSurface(store);
    const surface = screen.getByRole("toolbar", { name: "Éditeur" });
    expect(fireEvent.keyDown(surface, { key: "q" })).toBe(true);
    expect(fireEvent.keyDown(surface, { key: "Tab" })).toBe(true);
    expect(fireEvent.keyDown(surface, { key: "0" })).toBe(true);
  });

  it("ignore la frappe dans un champ, une composition et une touche déjà traitée", () => {
    const store = createShapeEditorStore(twoPartDocument());
    store.setSelection([{ kind: ESelectionKind.PART, partId: "a" }]);
    renderSurface(store);
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Cote" }), { key: "Backspace" });
    const surface = screen.getByRole("toolbar", { name: "Éditeur" });
    fireEvent.keyDown(surface, { key: "Delete", isComposing: true });
    surface.addEventListener(
      "keydown",
      (event) => {
        event.preventDefault();
      },
      { capture: true },
    );
    fireEvent.keyDown(surface, { key: "Delete" });
    expect(store.getState().editor.document.parts).toHaveLength(2);
  });

  it("applique les liaisons fournies et se détache au démontage", () => {
    const store = createShapeEditorStore(twoPartDocument());
    const { unmount } = renderSurface(store, { [EShortcutAction.TOOL_CALIBRATE]: ["k"] });
    const surface = screen.getByRole("toolbar", { name: "Éditeur" });
    fireEvent.keyDown(surface, { key: "k" });
    expect(store.getState().tool).toBe(EEditorTool.CALIBRATE);
    unmount();
    fireEvent.keyDown(surface, { key: "v" });
    expect(store.getState().tool).toBe(EEditorTool.CALIBRATE);
  });

  it("ne fait rien sans élément relié", () => {
    const store = createShapeEditorStore(twoPartDocument());
    render(
      <ShapeEditorProvider store={store}>
        <Surface attached={false} />
      </ShapeEditorProvider>,
    );
    fireEvent.keyDown(screen.getByRole("toolbar", { name: "Éditeur" }), { key: "h" });
    expect(store.getState().tool).toBe(EEditorTool.SELECT);
  });
});
