import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { applyToPoint } from "../../transform";
import { vec2 } from "../../vector";
import { parseXml } from "../../xml";
import { svgViewport } from "./svg-viewport";

/** Fenêtre d'une racine écrite en attributs. */
const viewport = (attributes: string, dpi = 96) =>
  svgViewport(parseXml(`<svg ${attributes}/>`, { maxElements: 1 }), dpi);

/** Image d'un point en unités utilisateur, arrondie au nanomètre. */
const image = (attributes: string, x: number, y: number, dpi = 96) => {
  const point = applyToPoint(viewport(attributes, dpi).matrix, vec2(x, y));
  return { x: Math.round(point.x * 1e9) / 1e9 + 0, y: Math.round(point.y * 1e9) / 1e9 + 0 };
};

describe("svgViewport", () => {
  it("met la viewBox à la taille physique et retourne y autour du bas", () => {
    const attributes = 'width="200mm" height="100mm" viewBox="0 0 20 10"';
    expect(image(attributes, 0, 10)).toEqual({ x: 0, y: 0 });
    expect(image(attributes, 20, 0)).toEqual({ x: 200, y: 100 });
    expect(viewport(attributes).unknownUnit).toBe(false);
  });

  it("tient compte de l'origine de la viewBox", () => {
    expect(image('width="10mm" height="10mm" viewBox="5 5 10 10"', 5, 15)).toEqual({ x: 0, y: 0 });
  });

  it("déduit la dimension manquante des proportions de la viewBox", () => {
    expect(image('width="10cm" viewBox="0 0 20 10"', 20, 0)).toEqual({ x: 100, y: 50 });
    expect(image('height="1in" viewBox="0 0 20 10"', 20, 0)).toEqual({ x: 50.8, y: 25.4 });
  });

  it("compte la viewBox en pixels sans taille, et le signale", () => {
    expect(image('viewBox="0 0 96 96"', 96, 0)).toEqual({ x: 25.4, y: 25.4 });
    expect(image('viewBox="0 0 72 72"', 72, 0, 72)).toEqual({ x: 25.4, y: 25.4 });
    expect(viewport('viewBox="0 0 96 96"').unknownUnit).toBe(true);
    expect(viewport('width="96px" height="96" viewBox="0 0 96 96"').unknownUnit).toBe(true);
  });

  it("compte une unité utilisateur pour un pixel sans viewBox", () => {
    expect(image('width="96" height="96"', 96, 0)).toEqual({ x: 25.4, y: 25.4 });
    expect(image("", 96, 96)).toEqual({ x: 25.4, y: -25.4 });
    expect(viewport('width="10mm" height="10mm"').unknownUnit).toBe(true);
  });

  it("applique preserveAspectRatio : centrage par défaut, alignements, slice et none", () => {
    const box = 'width="40mm" height="20mm" viewBox="0 0 10 10"';
    expect(image(box, 0, 10)).toEqual({ x: 10, y: 0 });
    expect(image(`${box} preserveAspectRatio="xMinYMax meet"`, 0, 10)).toEqual({ x: 0, y: 0 });
    expect(image(`${box} preserveAspectRatio="defer xMaxYMin"`, 0, 10)).toEqual({ x: 20, y: 0 });
    expect(image(`${box} preserveAspectRatio="xMidYMid slice"`, 0, 10)).toEqual({
      x: 0,
      y: -10,
    });
    expect(image(`${box} preserveAspectRatio="none"`, 10, 0)).toEqual({ x: 40, y: 20 });
    expect(image(`${box} preserveAspectRatio="n'importe quoi"`, 0, 10)).toEqual({ x: 10, y: 0 });
    expect(image(`${box} preserveAspectRatio="defer"`, 0, 10)).toEqual({ x: 10, y: 0 });
  });

  it("ignore une taille en pourcentage", () => {
    expect(image('width="100%" height="100%" viewBox="0 0 96 96"', 96, 0)).toEqual({
      x: 25.4,
      y: 25.4,
    });
  });

  it.each(["0 0 10", "0 0 0 10", "0 0 10 -1", "0 0 a 10"])(
    "refuse la viewBox %j (INVALID_SVG)",
    (box) => {
      expect(() => viewport(`viewBox="${box}"`)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_SVG }),
      );
    },
  );
});
