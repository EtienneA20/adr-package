import { act, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { renderInEditor } from "../../mui-test-utils";
import { EEditorTool } from "../../react";
import { twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { ShapeToolbar } from "./shape-toolbar";

/** Taille du canevas lue par la barre d'outils. */
const VIEW = { width: 400, height: 300 };

describe("ShapeToolbar", () => {
  it("est une barre d'outils nommée qui choisit l'outil", async () => {
    const { store, user } = renderInEditor(<ShapeToolbar />, { document: twoPartDocument() });
    expect(screen.getByRole("toolbar", { name: "Outils de l'éditeur" })).toBeInTheDocument();
    const pan = screen.getByRole("button", { name: "Main" });
    await user.click(pan);
    expect(store.getState().tool).toBe(EEditorTool.PAN);
    expect(pan).toHaveAttribute("aria-pressed", "true");
    expect(pan).toHaveAttribute("aria-keyshortcuts", "H");
    expect(screen.getByRole("button", { name: "Calibrer un calque" })).not.toHaveAttribute(
      "aria-keyshortcuts",
    );
    await user.click(pan);
    expect(store.getState().tool).toBe(EEditorTool.PAN);
    expect(screen.queryByRole("button", { name: "Zoom avant" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Édition symétrique" })).not.toBeInTheDocument();
  });

  it("limite les outils proposés et ajoute les actions en enfants", () => {
    renderInEditor(
      <ShapeToolbar tools={[EEditorTool.SELECT, EEditorTool.DIMENSION]}>
        <button type="button">Commander</button>
      </ShapeToolbar>,
    );
    expect(screen.getByRole("button", { name: "Cote" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Main" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Commander" })).toBeInTheDocument();
  });

  it("annule et rétablit, le libellé nommant l'action", async () => {
    const { store, user } = renderInEditor(<ShapeToolbar />, { document: twoPartDocument() });
    expect(screen.getByRole("button", { name: "Annuler" })).toBeDisabled();
    act(() => {
      store.execute(
        { type: EShapeCommandType.RENAME_PART, partId: "a", name: "Plateau" },
        { label: "Renommer" },
      );
    });
    await user.click(screen.getByRole("button", { name: "Annuler : Renommer" }));
    expect(store.getState().editor.document.parts[0]?.name).toBe("Socle");
    await user.click(screen.getByRole("button", { name: "Rétablir : Renommer" }));
    expect(store.getState().editor.document.parts[0]?.name).toBe("Plateau");
  });

  it("zoome au centre du canevas et ajuste la vue au document", async () => {
    const { store, user } = renderInEditor(<ShapeToolbar getViewSize={() => VIEW} />);
    const zoom = store.getState().viewport.zoom;
    await user.click(screen.getByRole("button", { name: "Zoom avant" }));
    expect(store.getState().viewport.zoom).toBeCloseTo(zoom * 1.25, 9);
    await user.click(screen.getByRole("button", { name: "Zoom arrière" }));
    expect(store.getState().viewport.zoom).toBeCloseTo(zoom, 9);
    await user.click(screen.getByRole("button", { name: "Ajuster la vue au document" }));
    expect(store.getState().viewport.zoom).not.toBeCloseTo(zoom, 3);
  });

  it("bascule l'aimantation et l'édition symétrique", async () => {
    const axis = { partId: "a", axis: { point: vec2(5, 0), direction: vec2(0, 1) } };
    const { store, user } = renderInEditor(<ShapeToolbar symmetryAxis={axis} />);
    const snapping = screen.getByRole("button", { name: "Aimantation" });
    expect(snapping).toHaveAttribute("aria-pressed", "true");
    await user.click(snapping);
    expect(store.getState().snapping.enabled).toBe(false);
    const symmetry = screen.getByRole("button", { name: "Édition symétrique" });
    await user.click(symmetry);
    expect(store.getState().symmetry).toBe(axis);
    expect(symmetry).toHaveAttribute("aria-pressed", "true");
    await user.click(symmetry);
    expect(store.getState().symmetry).toBeUndefined();
  });

  it("propose les outils de dessin, et le nombre de côtés du polygone", async () => {
    const { store, user } = renderInEditor(<ShapeToolbar />);
    expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument();
    for (const name of ["Rectangle", "Cercle", "Plume", "Mesurer", "Polygone"]) {
      await user.click(screen.getByRole("button", { name }));
      expect(screen.getByRole("button", { name })).toHaveAttribute("aria-pressed", "true");
    }
    const sides = screen.getByRole("spinbutton", { name: "Côtés" });
    await user.click(sides);
    await user.keyboard("{ArrowUp}{ArrowUp}{Enter}");
    expect(store.getState().drawing.polygonSides).toBe(8);
  });
});
