import { act, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { EShapeCommandType } from "../../command";
import { createMemoryCatalog } from "../../material";
import { mergeShapeUiLocale, SHAPE_UI_LOCALE_EN } from "../../mui-theme";
import { createShapeEditorStore, EEditorTool } from "../../react";
import { DARK_CANVAS_THEME } from "../../react-konva";
import { twoPartDocument } from "../../test-utils";
import { ShapeEditor } from "./shape-editor";

describe("ShapeEditor", () => {
  it("assemble barre d'outils, canevas et panneaux", () => {
    render(<ShapeEditor document={twoPartDocument()} />);
    expect(screen.getByRole("toolbar", { name: "Outils de l'éditeur" })).toBeInTheDocument();
    expect(screen.getByRole("application", { name: "Éditeur de formes" })).toBeInTheDocument();
    for (const title of [
      "Sélection",
      "Ancre",
      "Cotes",
      "Pièces",
      "Problèmes",
      "Grille et aimantation",
      "Calques de référence",
    ]) {
      expect(screen.getByRole("region", { name: title })).toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: "Exporter" })).toBeInTheDocument();
    expect(screen.getByRole("complementary")).toBeInTheDocument();
  });

  it("ajoute le panneau du matériau quand un catalogue est fourni", () => {
    const { unmount } = render(<ShapeEditor document={twoPartDocument()} />);
    expect(screen.queryByRole("region", { name: "Matériau" })).not.toBeInTheDocument();
    unmount();
    render(<ShapeEditor document={twoPartDocument()} catalog={createMemoryCatalog([])} />);
    expect(screen.getByRole("region", { name: "Matériau" })).toBeInTheDocument();
  });

  it("suit la locale donnée, jusqu'aux annonces du store", async () => {
    const locale = mergeShapeUiLocale(SHAPE_UI_LOCALE_EN, { parts: { title: "Components" } });
    const user = userEvent.setup();
    render(<ShapeEditor document={twoPartDocument()} locale={locale} />);
    expect(screen.getByRole("application", { name: "Shape editor" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Components" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Hand" }));
    expect(screen.getByRole("status")).toHaveTextContent("Tool: Hand");
  });

  it("utilise le store, les panneaux, les actions et le thème du canevas donnés", async () => {
    const onDocumentChange = vi.fn();
    const store = createShapeEditorStore(twoPartDocument(), { onDocumentChange });
    const user = userEvent.setup();
    render(
      <ShapeEditor
        store={store}
        panels={null}
        tools={[EEditorTool.SELECT]}
        toolbarActions={<button type="button">Commander</button>}
        canvasTheme={DARK_CANVAS_THEME}
        canvasProps={{ show: { rulers: false } }}
        height={300}
      />,
    );
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Exporter" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Commander" })).toBeInTheDocument();
    expect(screen.getByRole("application")).toHaveStyle({
      background: DARK_CANVAS_THEME.colors.background,
    });
    act(() => {
      store.execute({ type: EShapeCommandType.RENAME_PART, partId: "a", name: "Plateau" });
    });
    expect(onDocumentChange).toHaveBeenCalledOnce();
    const { viewport } = store.getState();
    await user.click(screen.getByRole("button", { name: "Ajuster la vue au document" }));
    expect(store.getState().viewport).toBe(viewport);
    await user.click(screen.getByRole("button", { name: "Zoom avant" }));
    expect(store.getState().viewport.zoom).toBeCloseTo(viewport.zoom * 1.25, 9);
  });
});
