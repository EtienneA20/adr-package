import Konva from "konva";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { EDimensionDrive, EDimensionKind, findPart } from "../../document";
import { EHandleSide } from "../../edit";
import { ESnapKind } from "../../snap";
import { twoPartDocument } from "../../test-utils";
import {
  IDENTITY_MATRIX,
  rotationMatrix,
  translationMatrix,
  multiplyMatrices,
} from "../../transform";
import { EIssueSeverity, EValidationIssueCode } from "../../validate";
import { vec2 } from "../../vector";
import { DEFAULT_CANVAS_THEME as theme } from "../canvas-theme";
import { DEFAULT_RENDERERS } from "./default-renderers";

/** Propriétés d'un élément React rendu. */
type Props = Record<string, unknown>;

/**
 * Élément React d'un rendu, vérifié.
 *
 * @param node - Nœud rendu.
 * @returns L'élément et ses propriétés.
 */
function element(node: ReactNode): ReactElement<Props> {
  if (!isValidElement<Props>(node)) throw new TypeError("élément attendu");
  return node;
}

const part = findPart(twoPartDocument(), "a");
const colors = theme.colors;

describe("DEFAULT_RENDERERS", () => {
  it("remplit une pièce de la couleur de son matériau, ou de sa carte à l'échelle du mm", () => {
    const base = { part, matrix: IDENTITY_MATRIX, selected: false, hovered: false, theme };
    expect(element(DEFAULT_RENDERERS.part(base)).props.fill).toBe(colors.partFill);
    const fill = { color: "#6b4a32", textureSize: 100, textureRotation: Math.PI / 2 };
    expect(element(DEFAULT_RENDERERS.part({ ...base, fill })).props).toMatchObject({
      fill: "#6b4a32",
    });
    const image = Object.assign(document.createElement("img"), { width: 200, height: 400 });
    const matrix = multiplyMatrices(translationMatrix(10, 20), rotationMatrix(Math.PI / 2));
    const textured = element(DEFAULT_RENDERERS.part({ ...base, matrix, fill: { ...fill, image } }));
    expect(textured.props).toMatchObject({
      fillPriority: "pattern",
      fillPatternImage: image,
      fillPatternRepeat: "repeat",
      fillPatternX: 10,
      fillPatternY: 20,
      fillPatternScaleX: 0.5,
      fillPatternScaleY: -0.25,
    });
    expect(textured.props.fillPatternRotation).toBeCloseTo(180, 9);
  });

  it("dessine une pièce selon son état, en Bézier fermées et remplissage evenodd", () => {
    const base = { part, matrix: IDENTITY_MATRIX, selected: false, hovered: false, theme };
    const plain = element(DEFAULT_RENDERERS.part(base));
    expect(plain.props).toMatchObject({
      stroke: colors.part,
      fillRule: "evenodd",
      strokeScaleEnabled: false,
    });
    expect(element(DEFAULT_RENDERERS.part({ ...base, selected: true })).props.stroke).toBe(
      colors.selection,
    );
    expect(element(DEFAULT_RENDERERS.part({ ...base, hovered: true })).props.stroke).toBe(
      colors.hover,
    );
    const locked = DEFAULT_RENDERERS.part({ ...base, part: { ...part, locked: true } });
    expect(element(locked).props.stroke).toBe(colors.partLocked);
    const context = {
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      bezierCurveTo: vi.fn(),
      closePath: vi.fn(),
      fillStrokeShape: vi.fn(),
    };
    const draw = plain.props.sceneFunc as (context: Konva.Context, shape: Konva.Shape) => void;
    draw(context as unknown as Konva.Context, new Konva.Shape());
    expect(context.beginPath).toHaveBeenCalledOnce();
    expect(context.closePath).toHaveBeenCalledTimes(2);
    expect(context.fillStrokeShape).toHaveBeenCalledOnce();
  });

  it("multiplie la carte de couleur par la couleur du matériau, sous le trait", () => {
    const base = { part, matrix: IDENTITY_MATRIX, selected: false, hovered: false, theme };
    const image = Object.assign(document.createElement("img"), { width: 100, height: 100 });
    const calls: string[] = [];
    const context = {
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      bezierCurveTo: vi.fn(),
      closePath: vi.fn(),
      fillStrokeShape: () => calls.push("fillStroke"),
      fillShape: () => calls.push("fillShape"),
      save: () => calls.push("save"),
      setAttr: (name: string, value: string) => calls.push(`${name}=${value}`),
      fill: (rule: string) => calls.push(`fill ${rule}`),
      restore: () => calls.push("restore"),
      strokeShape: () => calls.push("stroke"),
    };
    const drawWith = (color: string): void => {
      calls.length = 0;
      const fill = { color, image, textureSize: 100, textureRotation: 0 };
      const node = element(DEFAULT_RENDERERS.part({ ...base, fill }));
      const draw = node.props.sceneFunc as (context: Konva.Context, shape: Konva.Shape) => void;
      draw(context as unknown as Konva.Context, new Konva.Shape());
    };
    drawWith("#b4875e");
    expect(calls).toEqual([
      "fillShape",
      "save",
      "globalCompositeOperation=multiply",
      "fillStyle=#b4875e",
      "fill evenodd",
      "restore",
      "stroke",
    ]);
    // Le blanc est neutre : la carte seule, en un passage.
    drawWith("#FFFFFF");
    expect(calls).toEqual(["fillStroke"]);
  });

  it("dessine une ancre centrée, pleine si elle est sélectionnée", () => {
    const anchor = part.contour.outer.anchors[0];
    if (!anchor) throw new Error("ancre attendue");
    const base = {
      partId: "a",
      anchor,
      position: vec2(10, 20),
      selected: false,
      hovered: false,
      theme,
    };
    const plain = element(DEFAULT_RENDERERS.anchor(base));
    expect(plain.props).toMatchObject({
      x: 10 - theme.sizes.anchor / 2,
      fill: colors.anchorFill,
      stroke: colors.anchor,
    });
    const active = element(DEFAULT_RENDERERS.anchor({ ...base, selected: true, hovered: true }));
    expect(active.props).toMatchObject({ fill: colors.selection, stroke: colors.hover });
    const locked = element(
      DEFAULT_RENDERERS.anchor({ ...base, anchor: { ...anchor, locked: true } }),
    );
    expect(locked.props).toMatchObject({ fill: colors.partLocked });
  });

  it("dessine une poignée et son extrémité", () => {
    const base = {
      partId: "a",
      anchorId: "o0",
      side: EHandleSide.OUT,
      from: vec2(0, 0),
      to: vec2(5, 5),
      theme,
    };
    const plain = element(DEFAULT_RENDERERS.handle({ ...base, selected: false, hovered: false }));
    expect(plain.key).toBe("a/o0/out");
    const active = element(DEFAULT_RENDERERS.handle({ ...base, selected: true, hovered: true }));
    const [, tip] = active.props.children as ReactElement<Props>[];
    expect(tip?.props).toMatchObject({ x: 5, y: 5, fill: colors.selection, stroke: colors.hover });
  });

  it("dessine une cote : lignes, flèches et texte tourné", () => {
    const node = element(
      DEFAULT_RENDERERS.dimension({
        dimension: {
          id: "l",
          kind: EDimensionKind.EXTENT,
          partId: "a",
          axis: "x",
          offset: 1,
          drive: EDimensionDrive.NONE,
        },
        geometry: {
          value: 10,
          extensionLines: [[vec2(0, 0), vec2(0, -10)]],
          line: [vec2(0, -10), vec2(100, -10)],
          arrows: [{ tip: vec2(100, -10), direction: vec2(1, 0) }],
          textPosition: vec2(50, -10),
          textAngle: -Math.PI / 2,
        },
        text: "10 mm",
        theme,
      }),
    );
    const [lines, arrows, text] = node.props.children as [
      ReactElement<Props>[],
      ReactElement<Props>[],
      ReactElement<Props>,
    ];
    expect(lines).toHaveLength(2);
    const size = theme.sizes.fontSize * 0.8;
    expect(arrows[0]?.props.points).toEqual([
      100,
      -10,
      100 - size,
      -10 + size * 0.35,
      100 - size,
      -10 - size * 0.35,
    ]);
    expect(text.props).toMatchObject({ text: "10 mm", rotation: -90 });
  });

  it("dessine une aide ponctuelle en cercle et une aide linéaire en pointillé", () => {
    const guide = { kind: ESnapKind.GRID, from: vec2(0, 0), to: vec2(0, 0) };
    expect(
      element(DEFAULT_RENDERERS.guide({ guide, from: vec2(1, 1), to: vec2(1, 1), theme })).props,
    ).toHaveProperty("radius");
    expect(
      element(DEFAULT_RENDERERS.guide({ guide, from: vec2(1, 1), to: vec2(9, 1), theme })).props,
    ).toHaveProperty("dash");
  });

  it("colore un problème selon sa gravité", () => {
    const issue = {
      code: EValidationIssueCode.SELF_INTERSECTION,
      severity: EIssueSeverity.ERROR,
      message: "x",
      partId: "a",
    };
    expect(
      element(DEFAULT_RENDERERS.issue({ issue, position: vec2(0, 0), theme })).props.stroke,
    ).toBe(colors.error);
    const warning = { ...issue, severity: EIssueSeverity.WARNING };
    expect(
      element(DEFAULT_RENDERERS.issue({ issue: warning, position: vec2(0, 0), theme })).props
        .stroke,
    ).toBe(colors.warning);
  });
});
