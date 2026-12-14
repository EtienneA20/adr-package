import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { measureDimension } from "../../dimension";
import { EDimensionDrive } from "../../document";
import { createReferenceImage } from "../../reference";
import { type ITestPointerInput, pointerAt, twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { EEditorPreviewKind } from "../editor-preview";
import { EEditorTool } from "../editor-tool";
import { createPointerController } from "../pointer-controller";
import { createShapeEditorStore } from "../shape-editor-store";

const VIEW = { zoom: 10, offset: vec2(0, 200) };

/**
 * Événement pointeur au point (x, y) du document.
 *
 * @param x - Abscisse (mm).
 * @param y - Ordonnée (mm).
 * @param changes - Champs à remplacer.
 * @returns L'événement.
 */
function at(x: number, y: number, changes?: Partial<ITestPointerInput>): ITestPointerInput {
  return pointerAt(VIEW, vec2(x, y), changes);
}

/**
 * Store et contrôleur avec un outil actif, et un calque de 40 × 30 mm à l'origine.
 *
 * @param tool - Outil.
 * @returns Le store, le contrôleur, un clic et un survol.
 */
function setup(tool: EEditorTool) {
  const store = createShapeEditorStore(twoPartDocument(), {
    viewport: VIEW,
    tool,
    createId: () => "cote",
  });
  const reference = createReferenceImage(
    "photo.jpg",
    { width: 400, height: 300 },
    {
      id: "photo",
      scale: 0.1,
    },
  );
  store.execute({ type: EShapeCommandType.SET_REFERENCE, reference });
  const controller = createPointerController(store);
  const click = (x: number, y: number): void => {
    controller.down(at(x, y));
    controller.up(at(x, y));
  };
  const hover = (x: number, y: number): void => {
    controller.move(at(x, y, { pointerId: 9 }));
  };
  return { store, click, hover };
}

describe("dimensionGesture", () => {
  it("ajoute une cote entre deux points d'une même pièce, pilotante par échelle", () => {
    const { store, click, hover } = setup(EEditorTool.DIMENSION);
    hover(20, 0);
    expect(store.getState().preview).toBeUndefined();
    click(20.2, 0);
    expect(store.getState().preview).toEqual({
      kind: EEditorPreviewKind.DIMENSION,
      from: vec2(20, 0),
      to: vec2(20, 0),
    });
    hover(26, 8);
    expect(store.getState().preview?.to).toEqual(vec2(26, 8));
    hover(20.2, 10);
    expect(store.getState().preview?.to).toEqual(vec2(20, 10));
    click(20.2, 10);
    const { document } = store.getState().editor;
    const [dimension] = document.dimensions;
    expect(dimension).toMatchObject({ id: "cote", drive: EDimensionDrive.SCALE, offset: 2.4 });
    expect(dimension && measureDimension(document, dimension)).toBeCloseTo(10, 9);
    expect(store.getState().preview).toBeUndefined();
    expect(store.getState().announcement).toBe("Cote : 10 mm");
  });

  it("pilote par déplacement entre deux pièces", () => {
    const { store, click } = setup(EEditorTool.DIMENSION);
    click(20, 0);
    click(35, 5);
    expect(store.getState().editor.document.dimensions[0]?.drive).toBe(EDimensionDrive.MOVE);
  });

  it("ignore un clic hors de tout point ou sur le premier point", () => {
    const { store, click } = setup(EEditorTool.DIMENSION);
    click(25, 8);
    expect(store.getState().preview).toBeUndefined();
    click(20, 0);
    click(20, 0);
    click(25, 8);
    expect(store.getState().preview?.kind).toBe(EEditorPreviewKind.DIMENSION);
    expect(store.getState().editor.document.dimensions).toEqual([]);
  });

  it("recommence si le premier point a disparu", () => {
    const { store, click } = setup(EEditorTool.DIMENSION);
    click(20, 10);
    store.execute({ type: EShapeCommandType.REMOVE_ANCHOR, partId: "a", anchorId: "o3" });
    click(30, 10);
    expect(store.getState().preview?.from).toEqual(vec2(30, 10));
    expect(store.getState().editor.document.dimensions).toEqual([]);
  });
});

describe("calibrateGesture", () => {
  it("demande la distance entre deux points choisis sur un calque", () => {
    const { store, click, hover } = setup(EEditorTool.CALIBRATE);
    hover(5, 5);
    click(5, 5);
    expect(store.getState().preview).toMatchObject({ kind: EEditorPreviewKind.CALIBRATE });
    hover(15, 5);
    expect(store.getState().preview?.to).toEqual(vec2(15, 5));
    click(5, 5);
    expect(store.getState().calibration).toBeUndefined();
    click(15, 5);
    expect(store.getState().preview).toBeUndefined();
    expect(store.getState().calibration).toEqual({
      referenceId: "photo",
      a: vec2(5, 5),
      b: vec2(15, 5),
    });
    expect(store.getState().announcement).toBe(store.locale.announce.calibration);
  });

  it("ignore un clic hors calque, ou sur un calque verrouillé ou masqué", () => {
    const { store, click } = setup(EEditorTool.CALIBRATE);
    click(100, 100);
    expect(store.getState().preview).toBeUndefined();
    const [photo] = store.getState().editor.document.references;
    for (const changes of [{ locked: true }, { visible: false }]) {
      store.execute({
        type: EShapeCommandType.SET_REFERENCE,
        reference: { ...(photo ?? createReferenceImage("x", { width: 1, height: 1 })), ...changes },
      });
      click(5, 5);
      expect(store.getState().preview).toBeUndefined();
    }
  });

  it("abandonne si le calque a disparu entre les deux clics", () => {
    const { store, click } = setup(EEditorTool.CALIBRATE);
    click(5, 5);
    store.execute({ type: EShapeCommandType.REMOVE_REFERENCE, referenceId: "photo" });
    click(15, 5);
    expect(store.getState().preview).toBeUndefined();
    expect(store.getState().calibration).toBeUndefined();
  });
});
