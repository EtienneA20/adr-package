import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { EShapeCommandType } from "../../command";
import type { IShapeDocument } from "../../document";
import { createMemoryCatalog } from "../../material";
import { EEditorWorkspace, mergeShapeUiLocale, SHAPE_UI_LOCALE_EN } from "../../mui-theme";
import { createShapeEditorStore, EEditorTool } from "../../react";
import { DARK_CANVAS_THEME } from "../../react-konva";
import { ESelectionKind } from "../../selection";
import { twoPartDocument } from "../../test-utils";
import { ShapeEditor } from "./shape-editor";

/** Sélection de la première pièce, puis des deux. */
const [PART_A, PART_B] = [
  { kind: ESelectionKind.PART, partId: "a" },
  { kind: ESelectionKind.PART, partId: "b" },
] as const;

/**
 * Titres des panneaux affichés, dans l'ordre.
 *
 * @returns Les titres.
 */
function panels(): (string | null)[] {
  return within(screen.getByRole("tabpanel"))
    .getAllByRole("heading", { level: 2 })
    .map((title) => title.textContent);
}

/**
 * Document avec un calque de référence.
 *
 * @returns Le document.
 */
function referencedDocument(): IShapeDocument {
  const reference = {
    id: "plan",
    name: "Plan",
    source: "data:,",
    width: 10,
    height: 10,
    position: { x: 0, y: 0 },
    scale: 1,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
  };
  return { ...twoPartDocument(), references: [reference] };
}

describe("ShapeEditor", () => {
  it("assemble bandeau, outils, canevas et réglages", () => {
    render(<ShapeEditor document={twoPartDocument()} title="Plaque" sx={{ borderRadius: 0 }} />);
    expect(screen.getByText("Plaque")).toBeInTheDocument();
    const tools = within(screen.getByRole("toolbar", { name: "Outils de l'éditeur" }));
    expect(tools.getAllByRole("button").map((button) => button.textContent)).toEqual([
      "Sélection",
      "Formes",
      "Points",
      "Mesures",
    ]);
    expect(screen.getByRole("application", { name: "Éditeur de formes" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Exporter" })).toBeInTheDocument();
    expect(screen.getByRole("complementary", { name: "Réglages" })).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Espace de travail" })).not.toBeInTheDocument();
  });

  it("ne montre que les réglages de la sélection, le reste dans « Document »", async () => {
    const store = createShapeEditorStore(twoPartDocument());
    const user = userEvent.setup();
    render(<ShapeEditor store={store} catalog={createMemoryCatalog([])} />);
    expect(screen.getByText("Choisissez une pièce pour la modifier.")).toBeInTheDocument();
    expect(panels()).toEqual(["Pièces", "Cotes"]);
    act(() => {
      store.setSelection([PART_A]);
    });
    expect(panels()).toEqual(["Sélection", "Cotes", "Volume", "Matériau", "Arrangement"]);
    const arrange = (): HTMLElement => screen.getByRole("button", { name: "Arrangement" });
    expect(arrange()).toHaveAttribute("aria-expanded", "false");
    act(() => {
      store.setSelection([PART_A, PART_B]);
    });
    expect(arrange()).toHaveAttribute("aria-expanded", "true");
    const [anchor] = twoPartDocument().parts[0]?.contour.outer.anchors ?? [];
    act(() => {
      store.setSelection([
        { kind: ESelectionKind.ANCHOR, partId: "a", anchorId: anchor?.id ?? "" },
      ]);
    });
    expect(panels()).toContain("Ancre");
    await user.click(screen.getByRole("tab", { name: /Document/ }));
    expect(panels()).toEqual([
      "Pièces",
      "Problèmes",
      "Grille et aimantation",
      "Calques de référence",
    ]);
  });

  it("retient les panneaux repliés d'une sélection à l'autre", async () => {
    const store = createShapeEditorStore(twoPartDocument());
    const user = userEvent.setup();
    render(<ShapeEditor store={store} />);
    act(() => {
      store.setSelection([PART_A]);
    });
    const volume = (): HTMLElement => screen.getByRole("button", { name: "Volume" });
    await user.click(volume());
    act(() => {
      store.setSelection([]);
    });
    act(() => {
      store.setSelection([PART_B]);
    });
    expect(volume()).toHaveAttribute("aria-expanded", "false");
  });

  it("compte les problèmes sur l'onglet du document", () => {
    const [first, ...others] = twoPartDocument().parts;
    if (!first) throw new Error("document de test vide");
    const { outer } = first.contour;
    const [one, two, ...rest] = outer.anchors;
    if (!one || !two) throw new Error("contour de test vide");
    // Deux ancres échangées : le contour se croise.
    const anchors = [two, one, ...rest];
    const crossed = { ...first, contour: { ...first.contour, outer: { ...outer, anchors } } };
    render(<ShapeEditor document={{ ...twoPartDocument(), parts: [crossed, ...others] }} />);
    expect(screen.getByRole("tab", { name: /Document Problèmes : \d/ })).toBeInTheDocument();
  });

  it("revient aux réglages de la pièce quand on la choisit au canevas", async () => {
    const store = createShapeEditorStore(twoPartDocument());
    const user = userEvent.setup();
    render(<ShapeEditor store={store} />);
    const tab = screen.getByRole("tab", { name: "Document" });
    const canvas = screen.getByRole("application");
    await user.click(tab);
    fireEvent.click(canvas);
    expect(tab).toHaveAttribute("aria-selected", "true");
    act(() => {
      store.setSelection([PART_A]);
    });
    expect(tab).toHaveAttribute("aria-selected", "true");
    fireEvent.click(canvas);
    expect(screen.getByRole("tab", { name: "Pièce" })).toHaveAttribute("aria-selected", "true");
  });

  it("ouvre les calques avec l'outil de calibration", () => {
    const store = createShapeEditorStore(referencedDocument());
    render(<ShapeEditor store={store} />);
    act(() => {
      store.setTool(EEditorTool.CALIBRATE);
    });
    expect(screen.getByRole("tab", { name: "Document" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("button", { name: "Calques de référence" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("montre le dessin, l'aperçu 3D, ou les deux", async () => {
    const user = userEvent.setup();
    render(
      <ShapeEditor
        document={twoPartDocument()}
        preview={<p>Aperçu</p>}
        slotProps={{ preview: { sx: { p: 2 } } }}
      />,
    );
    const choice = (name: string): HTMLElement => screen.getByRole("button", { name });
    expect(choice("Dessin et 3D")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("application")).toBeInTheDocument();
    expect(screen.getByText("Aperçu").parentElement).toHaveStyle({ padding: "16px" });
    await user.click(choice("3D"));
    expect(screen.queryByRole("application")).not.toBeInTheDocument();
    expect(screen.queryByRole("toolbar")).not.toBeInTheDocument();
    await user.click(choice("3D"));
    expect(screen.getByText("Aperçu")).toBeInTheDocument();
    await user.click(choice("Dessin"));
    expect(screen.queryByText("Aperçu")).not.toBeInTheDocument();
  });

  it("part de l'espace de travail demandé", () => {
    render(<ShapeEditor preview="Aperçu" defaultWorkspace={EEditorWorkspace.DRAWING} />);
    expect(screen.queryByText("Aperçu")).not.toBeInTheDocument();
  });

  it("suit la locale donnée, jusqu'aux annonces du store", async () => {
    const locale = mergeShapeUiLocale(SHAPE_UI_LOCALE_EN, { parts: { title: "Components" } });
    const user = userEvent.setup();
    render(<ShapeEditor document={twoPartDocument()} locale={locale} />);
    expect(screen.getByRole("application", { name: "Shape editor" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Components" })).toBeInTheDocument();
    const hand = screen.getByRole("button", { name: "Hand" });
    await user.click(hand);
    expect(screen.getByRole("status")).toHaveTextContent("Tool: Hand");
    await user.click(hand);
    expect(hand).toHaveAttribute("aria-pressed", "false");
  });

  it("utilise le store, les panneaux, les actions et le thème du canevas donnés", async () => {
    const onDocumentChange = vi.fn();
    const store = createShapeEditorStore(twoPartDocument(), { onDocumentChange });
    const user = userEvent.setup();
    const { rerender } = render(
      <ShapeEditor
        store={store}
        panels={null}
        tools={[EEditorTool.SELECT, EEditorTool.DIMENSION]}
        symmetryAxis={{ partId: "a", axis: { point: { x: 0, y: 0 }, direction: { x: 0, y: 1 } } }}
        toolbarActions={<button type="button">Commander</button>}
        canvasTheme={DARK_CANVAS_THEME}
        canvasProps={{ show: { rulers: false } }}
        height={300}
      />,
    );
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Exporter" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Main" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cote" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Commander" })).toBeInTheDocument();
    expect(screen.getByRole("application")).toHaveStyle({
      background: DARK_CANVAS_THEME.colors.background,
    });
    await user.click(screen.getByRole("button", { name: "Symétrie : édition en miroir" }));
    expect(store.getState().symmetry?.partId).toBe("a");
    act(() => {
      store.execute({ type: EShapeCommandType.RENAME_PART, partId: "a", name: "Plateau" });
    });
    expect(onDocumentChange).toHaveBeenCalledOnce();
    const { viewport } = store.getState();
    await user.click(screen.getByRole("button", { name: "Ajuster la vue au document" }));
    expect(store.getState().viewport).toBe(viewport);
    await user.click(screen.getByRole("button", { name: "Zoom avant" }));
    expect(store.getState().viewport.zoom).toBeCloseTo(viewport.zoom * 1.25, 9);
    rerender(<ShapeEditor store={store} panels={<p>Commande</p>} />);
    expect(screen.getByRole("complementary")).toHaveTextContent("Commande");
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
  });
});
