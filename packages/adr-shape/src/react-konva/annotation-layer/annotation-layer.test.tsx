import { render } from "@testing-library/react";
import Konva from "konva";
import { Stage } from "react-konva";
import { describe, expect, it } from "vitest";

import { createContour } from "../../create";
import { createDocument, createPart, freePlacement, type IShapeDocument } from "../../document";
import { dimensionDocument, polygon } from "../../test-utils";
import { ELengthUnit } from "../../units";
import { vec2 } from "../../vector";
import { DEFAULT_CANVAS_THEME } from "../canvas-theme";
import { DEFAULT_RENDERERS } from "../default-renderers";
import { AnnotationLayer, type IAnnotationLayerProps } from "./annotation-layer";

/** Vue des tests : 10 px par mm, origine du document en (0, 200). */
const VIEWPORT = { zoom: 10, offset: vec2(0, 200) };

/**
 * Rend le calque dans une scène Konva.
 *
 * @param document - Document dessiné (et validé).
 * @param options - Propriétés surchargées.
 * @returns La scène Konva.
 */
function setup(
  document: IShapeDocument,
  options: Partial<IAnnotationLayerProps> = {},
): Konva.Stage {
  render(
    <Stage width={400} height={300}>
      <AnnotationLayer
        document={document}
        validated={document}
        viewport={VIEWPORT}
        theme={DEFAULT_CANVAS_THEME}
        renderers={DEFAULT_RENDERERS}
        decimalSeparator=","
        dimensions
        issues
        symmetry={undefined}
        size={{ width: 400, height: 300 }}
        {...options}
      />
    </Stage>,
  );
  const stage = Konva.stages.at(-1);
  if (!stage) throw new Error("scène Konva attendue");
  return stage;
}

/**
 * Document dont l'unique pièce est un nœud papillon (contour auto-intersecté).
 *
 * @returns Le document.
 */
function bowTieDocument(): IShapeDocument {
  const contour = createContour(polygon("x", [vec2(0, 0), vec2(10, 10), vec2(10, 0), vec2(0, 10)]));
  return createDocument({
    parts: [createPart(contour, { id: "x", placement: freePlacement(vec2(0, 0)) })],
  });
}

describe("AnnotationLayer", () => {
  it("dessine chaque cote avec son texte au séparateur demandé", () => {
    const stage = setup({ ...dimensionDocument(), displayUnit: ELengthUnit.INCH });
    expect(stage.find(".dimension")).toHaveLength(6);
    const texts = stage.find<Konva.Text>("Text").map((node) => node.text());
    expect(texts.some((text) => /^\d+,\d+ in$/.test(text))).toBe(true);
  });

  it("ignore une cote dont la cible a disparu", () => {
    const document = dimensionDocument();
    const withoutCircle = { ...document, parts: document.parts.filter(({ id }) => id !== "c") };
    expect(setup(withoutCircle, { issues: false }).find(".dimension")).toHaveLength(4);
  });

  it("place les problèmes localisés du document validé", () => {
    const stage = setup(bowTieDocument());
    expect(stage.find(".issue").length).toBeGreaterThan(0);
  });

  it("masque les cotes et les problèmes sur demande", () => {
    const stage = setup(bowTieDocument(), { dimensions: false, issues: false });
    expect(stage.find(".issue")).toHaveLength(0);
    const dimensions = setup(dimensionDocument(), { dimensions: false, issues: false });
    expect(dimensions.find(".dimension")).toHaveLength(0);
  });

  it("trace l'axe de symétrie actif en trait mixte, placé avec sa pièce", () => {
    const document = dimensionDocument();
    const symmetry = { partId: "a", axis: { point: vec2(5, 0), direction: vec2(0, 1) } };
    const stage = setup(document, { symmetry });
    const [axis] = stage.find<Konva.Line>(".symmetry-axis");
    expect(axis?.dash()).toEqual([12, 4, 2, 4]);
    expect(axis?.stroke()).toBe(DEFAULT_CANVAS_THEME.colors.symmetryAxis);
    const [x1, , x2] = axis?.points() ?? [];
    expect(x1).toBeCloseTo(x2 ?? Number.NaN, 9);
  });

  it("ne trace pas d'axe sans pièce ou sans direction", () => {
    const document = dimensionDocument();
    for (const symmetry of [
      { partId: "absente", axis: { point: vec2(0, 0), direction: vec2(0, 1) } },
      { partId: "a", axis: { point: vec2(0, 0), direction: vec2(0, 0) } },
    ]) {
      expect(setup(document, { symmetry }).find(".symmetry-axis")).toHaveLength(0);
    }
  });
});
