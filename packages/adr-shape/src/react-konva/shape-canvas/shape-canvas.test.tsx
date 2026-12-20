import { act, fireEvent, render, screen } from "@testing-library/react";
import Konva from "konva";
import { describe, expect, it, vi } from "vitest";

import { createMaterial } from "../../material";
import {
  createShapeEditorStore,
  EEditorTool,
  type ICreateShapeEditorStoreOptions,
  ShapeEditorProvider,
} from "../../react";
import { ESelectionKind } from "../../selection";
import { twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { DARK_CANVAS_THEME } from "../canvas-theme";
import { type IShapeCanvasProps, ShapeCanvas } from "./shape-canvas";

/** Vue des tests : 10 px par mm, origine du document en (0, 200). */
const VIEW = { zoom: 10, offset: vec2(0, 200) };

/**
 * Rend un canevas de 400 × 300 px, vue fixée, sous un store.
 *
 * @param props - Propriétés du canevas.
 * @param options - Options du store.
 * @returns Le store, le conteneur et la scène Konva.
 */
function setup(props: IShapeCanvasProps = {}, options: ICreateShapeEditorStoreOptions = {}) {
  const store = createShapeEditorStore(twoPartDocument(), {
    viewport: VIEW,
    snapping: { enabled: false },
    ...options,
  });
  const view = render(
    <ShapeEditorProvider store={store}>
      <ShapeCanvas width={400} height={300} fitOnMount={false} {...props} />
    </ShapeEditorProvider>,
  );
  const canvas = screen.getByRole("application");
  const stage = Konva.stages.at(-1);
  if (!stage) throw new Error("scène Konva attendue");
  return { store, canvas, stage, ...view };
}

describe("ShapeCanvas", () => {
  it("rend les calques, la grille, les pièces et les règles, nommé par la locale", () => {
    const { canvas, stage } = setup();
    expect(canvas).toHaveAccessibleName("Éditeur de formes");
    expect(canvas).toHaveAttribute("tabindex", "0");
    expect(stage.getLayers().map((layer) => layer.name())).toEqual([
      "scene",
      "annotations",
      "edit",
      "rulers",
    ]);
    expect(stage.find(".part")).toHaveLength(2);
    expect(stage.find(".grid-major")).toHaveLength(1);
    expect(stage.find(".anchor")).toHaveLength(0);
  });

  it("masque les éléments demandés et applique le nom, la classe et le thème", () => {
    const { canvas, stage } = setup({
      show: { grid: false, rulers: false, issues: false, dimensions: false, references: false },
      "aria-label": "Plan",
      className: "plan",
      theme: DARK_CANVAS_THEME,
    });
    expect(canvas).toHaveAccessibleName("Plan");
    expect(canvas).toHaveClass("plan");
    expect(canvas.style.background).not.toBe("");
    expect(stage.getLayers().map((layer) => layer.name())).toEqual([
      "scene",
      "annotations",
      "edit",
    ]);
    expect(stage.find(".grid-major")).toHaveLength(0);
  });

  it("sélectionne au pointeur et montre les ancres de la pièce", () => {
    const { store, canvas, stage } = setup();
    fireEvent.pointerDown(canvas, { clientX: 220, clientY: 120, pointerId: 1, button: 0 });
    fireEvent.pointerUp(canvas, { clientX: 220, clientY: 120, pointerId: 1, button: 0 });
    expect(store.getState().selection).toEqual([{ kind: ESelectionKind.PART, partId: "a" }]);
    expect(canvas).toHaveFocus();
    expect(stage.find(".anchor")).toHaveLength(8);
  });

  it("déplace au glisser et annule à l'interruption du pointeur", () => {
    const { store, canvas } = setup();
    fireEvent.pointerDown(canvas, { clientX: 220, clientY: 120, pointerId: 1, button: 0 });
    fireEvent.pointerMove(canvas, { clientX: 250, clientY: 120, pointerId: 1, button: 0 });
    expect(store.getState().editor.history.past).toHaveLength(1);
    fireEvent.pointerCancel(canvas, { pointerId: 1 });
    expect(store.getState().editor.history.past).toHaveLength(0);
  });

  it("survole au pointeur et dessine les aides, l'aperçu et les segments", () => {
    const { store, canvas, stage } = setup();
    fireEvent.pointerMove(canvas, { clientX: 200, clientY: 100, pointerId: 7, button: -1 });
    expect(stage.find(".anchor")).toHaveLength(8);
    act(() => {
      store.setSelection([{ kind: ESelectionKind.SEGMENT, partId: "a", anchorId: "o0" }]);
      store.setGuides([{ kind: "grid", from: vec2(1, 1), to: vec2(1, 1) }]);
      store.setPreview({ kind: "marquee", from: vec2(0, 0), to: vec2(5, 5) });
    });
    expect(stage.find(".segments")).toHaveLength(1);
    expect(stage.find(".guide")).toHaveLength(1);
    expect(stage.find(".marquee")).toHaveLength(1);
    act(() => {
      store.setPreview({ kind: "dimension", from: vec2(0, 0), to: vec2(5, 5) });
    });
    expect(stage.find(".measure-preview")).toHaveLength(1);
  });

  it("laisse défiler la page jusqu'à un clic, puis prend la molette et le doigt", () => {
    const { store, canvas } = setup();
    const before = store.getState().viewport;
    expect(canvas.style.touchAction).toBe("pan-x pan-y");
    expect(fireEvent.wheel(canvas, { deltaY: -100, clientX: 200, clientY: 100 })).toBe(true);
    expect(store.getState().viewport).toBe(before);
    expect(canvas).toHaveTextContent("Cliquez dans l'éditeur pour zoomer");
    fireEvent.pointerDown(canvas, { clientX: 300, clientY: 20, pointerId: 1, button: 0 });
    fireEvent.pointerUp(canvas, { clientX: 300, clientY: 20, pointerId: 1, button: 0 });
    expect(canvas.style.touchAction).toBe("none");
    expect(fireEvent.wheel(canvas, { deltaY: -100, clientX: 200, clientY: 100 })).toBe(false);
    expect(store.getState().viewport).not.toBe(before);
  });

  it("zoome à la molette autour du pointeur, en pixels ou en lignes", () => {
    const { store, canvas } = setup({ activation: "always" });
    fireEvent.wheel(canvas, { deltaY: -100, clientX: 200, clientY: 100 });
    const { zoom } = store.getState().viewport;
    expect(zoom).toBeCloseTo(10 * Math.exp(0.15), 9);
    fireEvent.wheel(canvas, { deltaY: 1, deltaMode: 1, clientX: 200, clientY: 100 });
    expect(store.getState().viewport.zoom).toBeCloseTo(zoom * Math.exp(-0.024), 9);
  });

  it("fait défiler avec l'espace maintenu, puis rend l'outil précédent", () => {
    const { store, canvas } = setup({}, { tool: EEditorTool.DIMENSION });
    fireEvent.keyDown(canvas, { key: " " });
    fireEvent.keyDown(canvas, { key: " " });
    expect(store.getState().tool).toBe(EEditorTool.PAN);
    expect(canvas.style.cursor).toBe("grab");
    fireEvent.keyUp(canvas, { key: " " });
    expect(store.getState().tool).toBe(EEditorTool.DIMENSION);
    fireEvent.keyUp(canvas, { key: " " });
    fireEvent.keyDown(canvas, { key: "x" });
    expect(store.getState().tool).toBe(EEditorTool.DIMENSION);
  });

  it("reçoit les raccourcis clavier et annonce dans la région aria-live", () => {
    const { store, canvas } = setup();
    fireEvent.keyDown(canvas, { key: "m" });
    expect(store.getState().tool).toBe(EEditorTool.DIMENSION);
    expect(screen.getByRole("status")).toHaveTextContent("Outil : Cote");
  });

  it("ajuste la vue au document au montage", () => {
    const store = createShapeEditorStore(twoPartDocument(), { viewport: VIEW });
    render(
      <ShapeEditorProvider store={store}>
        <ShapeCanvas width={400} height={300} />
      </ShapeEditorProvider>,
    );
    expect(store.getState().viewport.zoom).not.toBe(10);
  });

  it("utilise les rendus fournis", () => {
    const anchor = vi.fn(() => null);
    const { store } = setup({ renderers: { anchor } });
    act(() => {
      store.setSelection([{ kind: ESelectionKind.PART, partId: "b" }]);
    });
    expect(anchor).toHaveBeenCalledWith(expect.objectContaining({ partId: "b", selected: false }));
  });

  it("attend sa taille avant de dessiner, et se détache au démontage", () => {
    const store = createShapeEditorStore(twoPartDocument(), { viewport: VIEW });
    const before = Konva.stages.length;
    const { unmount } = render(
      <ShapeEditorProvider store={store}>
        <ShapeCanvas />
      </ShapeEditorProvider>,
    );
    expect(Konva.stages.length).toBe(before);
    const canvas = screen.getByRole("application");
    expect(canvas.style.width).toBe("100%");
    unmount();
    fireEvent.wheel(canvas, { deltaY: -100 });
    expect(store.getState().viewport).toEqual(VIEW);
  });

  it("remplit les pièces de leur matériau, carte de couleur comprise une fois chargée", () => {
    const images: HTMLImageElement[] = [];
    vi.stubGlobal(
      "Image",
      vi.fn(function fakeImage() {
        const image = document.createElement("img");
        image.width = 50;
        image.height = 50;
        images.push(image);
        return image;
      }),
    );
    try {
      const base = twoPartDocument();
      const appearance = (materialId: string) => ({ materialId, zoneMaterials: {}, patterns: [] });
      const dressed = {
        ...base,
        materials: [
          createMaterial({ id: "uni", color: "#336699" }),
          createMaterial({ id: "bois", color: "#6b4a32", maps: { color: "bois.webp" } }),
        ],
        parts: base.parts.map((part, index) => ({
          ...part,
          appearance: appearance(index === 0 ? "uni" : "bois"),
        })),
      };
      const store = createShapeEditorStore(dressed, { viewport: VIEW });
      const { rerender } = render(
        <ShapeEditorProvider store={store}>
          <ShapeCanvas width={400} height={300} fitOnMount={false} />
        </ShapeEditorProvider>,
      );
      const stage = Konva.stages.at(-1);
      const fills = () => stage?.find(".part").map((node) => node.getAttr("fill") as unknown);
      expect(fills()).toEqual(["#336699", "#6b4a32"]);
      expect(images.map(({ src }) => src)).toEqual([expect.stringContaining("bois.webp")]);
      act(() => {
        images[0]?.dispatchEvent(new Event("load"));
        images[0]?.onload?.(new Event("load"));
      });
      expect(stage?.find(".part")[1]?.getAttr("fillPatternImage")).toBe(images[0]);
      rerender(
        <ShapeEditorProvider store={store}>
          <ShapeCanvas width={400} height={300} fitOnMount={false} show={{ materials: false }} />
        </ShapeEditorProvider>,
      );
      const plain = Konva.stages.at(-1)?.find(".part")[0]?.getAttr("fill") as unknown;
      expect(plain).not.toBe("#336699");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("ne redemande pas une image, et ignore celle qui arrive après le démontage", () => {
    const images: HTMLImageElement[] = [];
    vi.stubGlobal(
      "Image",
      vi.fn(function fakeImage() {
        const image = document.createElement("img");
        images.push(image);
        return image;
      }),
    );
    try {
      const base = twoPartDocument();
      const dressed = {
        ...base,
        materials: [createMaterial({ id: "bois", maps: { color: "bois.webp" } })],
        parts: base.parts.map((part) => ({
          ...part,
          appearance: { materialId: "bois", zoneMaterials: {}, patterns: [] },
        })),
      };
      const store = createShapeEditorStore(dressed, { viewport: VIEW });
      const view = (materials: boolean) => (
        <ShapeEditorProvider store={store}>
          <ShapeCanvas width={400} height={300} fitOnMount={false} show={{ materials }} />
        </ShapeEditorProvider>
      );
      const { rerender, unmount } = render(view(true));
      rerender(view(false));
      rerender(view(true));
      expect(images).toHaveLength(1);
      unmount();
      expect(() => {
        images[0]?.onload?.(new Event("load"));
      }).not.toThrow();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
