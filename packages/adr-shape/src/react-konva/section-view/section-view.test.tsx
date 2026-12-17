import { render, screen } from "@testing-library/react";
import Konva from "konva";
import { describe, expect, it } from "vitest";

import { createContour, createPolylinePath, createRectanglePath } from "../../create";
import { createPart } from "../../document";
import { createMaterial } from "../../material";
import { vec2 } from "../../vector";
import { EEdgeFace, EEdgeProfileKind, createExtrusion } from "../../volume";
import { DARK_CANVAS_THEME, DEFAULT_CANVAS_THEME } from "../canvas-theme";
import { SectionView, type ISectionViewProps } from "./section-view";

const CONTOUR = createContour(createRectanglePath(vec2(0, 0), 40, 20));
const PLATE = createPart(CONTOUR, { volume: createExtrusion(4) });
const ROUNDED = createPart(CONTOUR, {
  volume: createExtrusion(4, [
    { id: "r", faces: EEdgeFace.BOTH, profile: { kind: EEdgeProfileKind.ROUNDED, radius: 2 } },
  ]),
});
const LINE = { from: vec2(-5, 10), to: vec2(45, 10) };

/**
 * Rend la vue en 480 × 160 px.
 *
 * @param props - Propriétés à remplacer.
 * @returns La scène Konva.
 */
function setup(props: Partial<ISectionViewProps> = {}) {
  render(<SectionView part={PLATE} line={LINE} width={480} height={160} {...props} />);
  const stage = Konva.stages.at(-1);
  if (!stage) throw new Error("scène absente");
  return stage;
}

describe("SectionView", () => {
  it("dessine la coupe d'une plaque et cote son épaisseur", () => {
    const stage = setup();
    expect(stage.find(".section")[0]?.getAttr("fill")).toBe(DEFAULT_CANVAS_THEME.colors.partFill);
    expect(stage.find(".section")).toHaveLength(1);
    expect(stage.find(".thickness")).toHaveLength(1);
    expect(
      screen.getByRole("img", { name: "Coupe de la pièce (épaisseur au bord 4 mm)" }),
    ).toBeInTheDocument();
  });

  it("cote l'épaisseur au bord et l'épaisseur maximale d'un bord profilé", () => {
    const stage = setup({ part: ROUNDED, theme: DARK_CANVAS_THEME, label: "Coupe" });
    expect(stage.find(".thickness")).toHaveLength(2);
    expect(stage.find(".section")[0]?.getAttr("stroke")).toBe(DARK_CANVAS_THEME.colors.part);
    expect(screen.getByRole("img").getAttribute("aria-label")).toMatch(
      /^Coupe \(épaisseur au bord 0,\d+ mm, maximale 4 mm\)$/,
    );
  });

  it("remplit la coupe de la couleur effective du matériau", () => {
    const stage = setup({ material: createMaterial({ color: "#6b4a32" }) });
    expect(stage.find(".section")[0]?.getAttr("fill")).toBe("#6b4a32");
  });

  it("formate les épaisseurs à la demande ou les masque", () => {
    setup({ formatLength: (value) => `${value.toFixed(1)} mm` });
    expect(
      screen.getByRole("img", { name: "Coupe de la pièce (épaisseur au bord 4.0 mm)" }),
    ).toBeInTheDocument();
    const stage = setup({ showThickness: false });
    expect(stage.find(".thickness")).toHaveLength(0);
  });

  it("n'affiche rien pour une pièce invalide ou une droite qui la manque", () => {
    const bowTie = createPart(
      createContour(createPolylinePath([vec2(0, 0), vec2(10, 10), vec2(10, 0), vec2(0, 10)])),
    );
    expect(setup({ part: bowTie }).find(".section")).toHaveLength(0);
    expect(setup({ line: { from: vec2(0, 50), to: vec2(1, 50) } }).find(".section")).toHaveLength(
      0,
    );
  });
});
