import { describe, expect, it } from "vitest";

import { EAxis } from "../../edit";
import { contourArea } from "../../measure";
import { EAnchorKind } from "../../path";
import { type ITestPointerInput, pointerAt, twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { EEditorPreviewKind } from "../editor-preview";
import { EEditorTool } from "../editor-tool";
import { createShapeEditorStore, type ICreateShapeEditorStoreOptions } from "../shape-editor-store";
import { createPointerController } from "./pointer-controller";

const VIEW = { zoom: 10, offset: vec2(0, 1000) };

/**
 * Store, contrôleur et raccourcis de geste pour un outil.
 *
 * @param tool - Outil.
 * @param options - Options du store.
 * @returns Le store et les gestes.
 */
function setup(tool: EEditorTool, options: ICreateShapeEditorStoreOptions = {}) {
  const store = createShapeEditorStore(twoPartDocument(), {
    viewport: VIEW,
    snapping: { enabled: false },
    tool,
    ...options,
  });
  const controller = createPointerController(store, { rulerSize: 20 });
  const at = (x: number, y: number, changes?: Partial<ITestPointerInput>) =>
    pointerAt(VIEW, vec2(x, y), changes);
  const drag = (
    from: readonly [number, number],
    to: readonly [number, number],
    changes?: Partial<ITestPointerInput>,
  ) => {
    controller.down(at(...from, changes));
    controller.move(at(...from, changes));
    controller.move(at(...to, changes));
  };
  const release = (x: number, y: number) => {
    controller.up(at(x, y));
  };
  const click = (x: number, y: number) => {
    controller.down(at(x, y));
    release(x, y);
  };
  const lastPart = () => store.getState().editor.document.parts.at(-1);
  return { store, controller, at, drag, release, click, lastPart };
}

describe("outils Rectangle, Cercle et Polygone", () => {
  it("dessine un rectangle dans tous les sens, avec ses dimensions", () => {
    const { store, drag, release, lastPart } = setup(EEditorTool.RECTANGLE);
    drag([50, 40], [30, 10]);
    expect(store.getState().preview).toMatchObject({
      kind: EEditorPreviewKind.SHAPE,
      text: "20 mm × 30 mm",
    });
    release(30, 10);
    const part = lastPart();
    expect(part).toMatchObject({ name: "Rectangle", placement: { position: vec2(30, 10) } });
    expect(contourArea(part!.contour)).toBeCloseTo(600, 9);
    const { selection, tool, announcement, preview, editor } = store.getState();
    expect(selection).toEqual([{ kind: "part", partId: part?.id }]);
    expect(tool).toBe(EEditorTool.SELECT);
    expect(announcement).toBe("Rectangle : 20 mm × 30 mm");
    expect(preview).toBeUndefined();
    expect(editor.history.past).toHaveLength(1);
  });

  it("dessine un carré avec Maj", () => {
    const { drag, release, lastPart } = setup(EEditorTool.RECTANGLE);
    drag([50, 40], [60, 65], { shift: true });
    release(60, 65);
    expect(contourArea(lastPart()!.contour)).toBeCloseTo(625, 9);
  });

  it("dessine un cercle depuis son centre, et un polygone aux côtés choisis", () => {
    const circle = setup(EEditorTool.CIRCLE);
    circle.drag([50, 50], [60, 50]);
    expect(circle.store.getState().preview?.text).toBe("Ø 20 mm");
    circle.release(60, 50);
    expect(circle.lastPart()?.contour.outer.anchors[0]?.arc?.radius).toBe(10);
    const polygon = setup(EEditorTool.POLYGON, { drawing: { polygonSides: 5 } });
    polygon.drag([50, 50], [50, 60]);
    polygon.release(50, 60);
    expect(polygon.lastPart()?.contour.outer.anchors).toHaveLength(5);
    expect(polygon.lastPart()?.name).toBe("Polygone");
  });

  it("explique un clic sans glisser ou une forme plate, et abandonne à l'interruption", () => {
    const { store, controller, drag, release, click } = setup(EEditorTool.RECTANGLE);
    click(50, 50);
    expect(store.getState().announcement).toContain("faites glisser");
    drag([50, 40], [60, 40]);
    release(60, 40);
    expect(store.getState().editor.document.parts).toHaveLength(2);
    drag([50, 40], [60, 50]);
    controller.cancel();
    expect(store.getState().preview).toBeUndefined();
    expect(store.getState().editor.document.parts).toHaveLength(2);
  });
});

describe("outil Plume", () => {
  it("pose des ancres, tire des poignées et ferme sur la première", () => {
    const { store, controller, at, drag, release, click, lastPart } = setup(EEditorTool.PEN);
    controller.move(at(48, 50));
    expect(store.getState().preview).toBeUndefined();
    click(50, 50);
    controller.move(at(60, 50));
    expect(store.getState().preview).toMatchObject({ kind: "pen", text: "10 mm" });
    drag([70, 50], [70, 60]);
    release(70, 60);
    click(60, 70);
    click(50.2, 50.2);
    const part = lastPart();
    expect(part?.name).toBe("Tracé");
    expect(part?.contour.outer.anchors.map(({ kind }) => kind)).toEqual([
      EAnchorKind.SHARP,
      EAnchorKind.SYMMETRIC,
      EAnchorKind.SHARP,
    ]);
    expect(store.getState().tool).toBe(EEditorTool.SELECT);
  });

  it("ne ferme pas un tracé de deux ancres, et une interruption retire l'ancre du geste", () => {
    const { store, controller, at, click } = setup(EEditorTool.PEN);
    click(50, 50);
    click(70, 50);
    click(50, 50);
    expect(store.getState().preview?.path?.anchors).toHaveLength(3);
    controller.down(at(70, 70));
    controller.cancel();
    expect(store.getState().preview?.path?.anchors).toHaveLength(3);
    const alone = setup(EEditorTool.PEN);
    alone.controller.down(alone.at(50, 50));
    alone.controller.cancel();
    expect(alone.store.getState().preview).toBeUndefined();
  });
});

describe("outil Mesure", () => {
  it("affiche la distance et l'angle jusqu'au geste suivant, sans toucher au document", () => {
    const { store, controller, drag, release, click } = setup(EEditorTool.MEASURE);
    drag([50, 50], [53, 54]);
    release(53, 54);
    const text = "5 mm · angle 53,1° · x 3 mm, y 4 mm";
    expect(store.getState()).toMatchObject({
      preview: { kind: "measure", text },
      announcement: text,
    });
    expect(store.getState().editor.history.past).toHaveLength(0);
    click(60, 60);
    expect(store.getState().preview).toBeUndefined();
    drag([50, 50], [53, 54]);
    controller.cancel();
    expect(store.getState().preview).toBeUndefined();
  });
});

describe("repères tirés des règles", () => {
  it("tire un repère de chaque règle, aucun depuis le coin", () => {
    const { store, controller, at, drag, release } = setup(EEditorTool.RECTANGLE);
    drag([1, 50], [30, 50]);
    release(30, 50);
    drag([50, 99], [50, 70]);
    release(50, 70);
    controller.down(at(1, 99));
    controller.move(at(30, 70));
    const guides = store.getState().rulerGuides;
    expect(guides.map(({ axis, position }) => [axis, position])).toEqual([
      [EAxis.X, 30],
      [EAxis.Y, 70],
    ]);
    expect(store.getState().editor.history.past).toHaveLength(0);
  });

  it("déplace un repère, le retire sur sa règle, et le rend à l'interruption", () => {
    const rulerGuides = [
      { id: "g", axis: EAxis.X, position: 60 },
      { id: "h", axis: EAxis.Y, position: 80 },
    ];
    const { store, controller, drag, release } = setup(EEditorTool.SELECT, { rulerGuides });
    drag([60, 50], [65, 50]);
    expect(store.getState().rulerGuides).toContainEqual({ ...rulerGuides[0], position: 65 });
    controller.cancel();
    expect(store.getState().rulerGuides).toEqual(rulerGuides);
    drag([60, 50], [1, 50]);
    release(1, 50);
    expect(store.getState().rulerGuides).toEqual([rulerGuides[1]]);
  });

  it("préfère une pièce à un repère qui passe au même endroit", () => {
    const rulerGuides = [{ id: "g", axis: EAxis.X, position: 22 }];
    const { store, drag, release } = setup(EEditorTool.SELECT, { rulerGuides });
    drag([22, 2], [24, 2]);
    release(24, 2);
    expect(store.getState().rulerGuides).toEqual(rulerGuides);
    expect(store.getState().editor.history.past).toHaveLength(1);
  });
});
