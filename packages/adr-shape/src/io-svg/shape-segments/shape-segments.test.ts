import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { vec2 } from "../../vector";
import { parseXml } from "../../xml";
import { shapeSegments } from "./shape-segments";

/** Segments d'un élément écrit en XML. */
const segments = (source: string) => {
  const element = parseXml(source, { maxElements: 1 });
  return shapeSegments(element, element.name);
};
const move = (x: number, y: number) => ({ kind: "move", to: vec2(x, y) });
const line = (x: number, y: number) => ({ kind: "line", to: vec2(x, y) });
const arc = (rx: number, ry: number, x: number, y: number) => ({
  kind: "arc",
  rx,
  ry,
  rotation: 0,
  largeArc: false,
  sweep: true,
  to: vec2(x, y),
});
const close = { kind: "close" };

describe("shapeSegments", () => {
  it("renvoie undefined pour un élément qui n'est pas une forme", () => {
    expect(segments("<g/>")).toBeUndefined();
  });

  it("lit un path, vide sans attribut d", () => {
    expect(segments('<path d="M1 2 L3 4"/>')).toEqual([move(1, 2), line(3, 4)]);
    expect(segments("<path/>")).toEqual([]);
  });

  it("lit un rect sans arrondi, unités comprises", () => {
    expect(segments('<rect x="1" y="2" width="1in" height="4px"/>')).toEqual([
      move(1, 2),
      line(97, 2),
      line(97, 6),
      line(1, 6),
      close,
    ]);
  });

  it("lit un rect arrondi, l'autre rayon par défaut, bornés à la demi-dimension", () => {
    expect(segments('<rect width="10" height="4" rx="1"/>')).toEqual([
      move(1, 0),
      line(9, 0),
      arc(1, 1, 10, 1),
      line(10, 3),
      arc(1, 1, 9, 4),
      line(1, 4),
      arc(1, 1, 0, 3),
      line(0, 1),
      arc(1, 1, 1, 0),
      close,
    ]);
    expect(segments('<rect width="10" height="4" ry="9"/>')?.[2]).toEqual(arc(5, 2, 10, 2));
    expect(segments('<rect width="10" height="4" rx="-1" ry="0"/>')).toHaveLength(5);
  });

  it("ne dessine rien pour un rect, un cercle ou une ellipse de dimension nulle", () => {
    expect(segments('<rect width="0" height="4"/>')).toEqual([]);
    expect(segments('<rect width="4" height="-1"/>')).toEqual([]);
    expect(segments('<circle r="0"/>')).toEqual([]);
    expect(segments('<ellipse rx="2"/>')).toEqual([]);
  });

  it("lit un cercle et une ellipse en deux demi-arcs", () => {
    expect(segments('<circle cx="5" cy="5" r="2"/>')).toEqual([
      move(7, 5),
      arc(2, 2, 3, 5),
      arc(2, 2, 7, 5),
      close,
    ]);
    expect(segments('<ellipse cx="0" cy="0" rx="4" ry="2"/>')?.[1]).toEqual(arc(4, 2, -4, 0));
  });

  it("lit line, polyline et polygon", () => {
    expect(segments('<line x1="1" y1="2" x2="3" y2="4"/>')).toEqual([move(1, 2), line(3, 4)]);
    expect(segments('<polyline points="0,0 1,0 1,1 9"/>')).toEqual([
      move(0, 0),
      line(1, 0),
      line(1, 1),
    ]);
    expect(segments('<polygon points="0 0 1 0 1 1"/>')).toEqual([
      move(0, 0),
      line(1, 0),
      line(1, 1),
      close,
    ]);
    expect(segments("<polygon/>")).toEqual([]);
  });

  it("refuse des points mal formés (INVALID_SVG)", () => {
    expect(() => segments('<polygon points="0 0 a"/>')).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_SVG }),
    );
  });
});
