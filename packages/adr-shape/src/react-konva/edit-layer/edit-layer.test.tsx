import { act, render } from "@testing-library/react";
import Konva from "konva";
import { describe, expect, it } from "vitest";

import { createAnchor, createRectanglePath } from "../../create";
import { createDocument } from "../../document";
import { EAxis } from "../../edit";
import {
  createShapeEditorStore,
  EEditorPreviewKind,
  type IEditorPreview,
  ShapeEditorProvider,
} from "../../react";
import { vec2 } from "../../vector";
import { ShapeCanvas } from "../shape-canvas";

const VIEW = { zoom: 10, offset: vec2(0, 200) };

/**
 * Canevas vide de 400 × 300 px, avec un aperçu et des repères.
 *
 * @param preview - Aperçu.
 * @returns La scène Konva.
 */
function stageWith(preview: IEditorPreview): Konva.Stage {
  const store = createShapeEditorStore(createDocument(), { viewport: VIEW });
  render(
    <ShapeEditorProvider store={store}>
      <ShapeCanvas width={400} height={300} fitOnMount={false} />
    </ShapeEditorProvider>,
  );
  act(() => {
    store.setPreview(preview);
    store.setRulerGuides([
      { id: "x", axis: EAxis.X, position: 5 },
      { id: "y", axis: EAxis.Y, position: 5 },
    ]);
  });
  return Konva.stages.at(-1)!;
}

/**
 * Position de l'étiquette d'un aperçu.
 *
 * @param stage - Scène.
 * @returns La position, ou `undefined` sans étiquette.
 */
const labelOf = (stage: Konva.Stage) => stage.findOne(".preview-label")?.position();

/**
 * Nombre d'ancres de l'aperçu.
 *
 * @param stage - Scène.
 * @returns Le nombre de carrés.
 */
const anchorsOf = (stage: Konva.Stage) =>
  stage.findOne<Konva.Group>(".path-preview")?.getChildren((node) => node.getClassName() === "Rect")
    .length;

describe("EditLayer", () => {
  it("dessine la forme en cours, ses dimensions et les repères", () => {
    const stage = stageWith({
      kind: EEditorPreviewKind.SHAPE,
      from: vec2(0, 0),
      to: vec2(4, 2),
      path: createRectanglePath(vec2(0, 0), 4, 2),
      text: "4 mm × 2 mm",
    });
    expect(anchorsOf(stage)).toBe(0);
    expect(labelOf(stage)).toEqual({ x: 54, y: 194 });
    expect(stage.find<Konva.Line>(".ruler-guide").map((line) => line.points())).toEqual([
      [50, 0, 50, 300],
      [0, 150, 400, 150],
    ]);
  });

  it("dessine le tracé de la plume jusqu'au pointeur, étiquette gardée dans le canevas", () => {
    const anchors = [createAnchor(vec2(10, 5)), createAnchor(vec2(20, 5))];
    const stage = stageWith({
      kind: EEditorPreviewKind.PEN,
      from: vec2(20, 5),
      to: vec2(39, -9.5),
      path: { anchors, closed: false },
      text: "23,9 mm",
    });
    expect(anchorsOf(stage)).toBe(2);
    const label = labelOf(stage)!;
    expect(label.x).toBeLessThan(370);
    expect(label.y).toBeLessThan(295);
  });

  it("ne dessine rien pour une forme encore sans tracé, ni étiquette sans texte", () => {
    const stage = stageWith({
      kind: EEditorPreviewKind.SHAPE,
      from: vec2(0, 0),
      to: vec2(0, 0),
    });
    expect(stage.find(".path-preview")).toHaveLength(0);
    expect(labelOf(stage)).toBeUndefined();
  });
});
