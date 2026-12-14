import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { vec2 } from "../../vector";
import { parsePathData } from "./parse-path-data";

const move = (x: number, y: number) => ({ kind: "move", to: vec2(x, y) });
const line = (x: number, y: number) => ({ kind: "line", to: vec2(x, y) });
const close = { kind: "close" };

describe("parsePathData", () => {
  it("renvoie une liste vide pour des données vides", () => {
    expect(parsePathData("  ")).toEqual([]);
  });

  it("lit droites absolues et relatives, horizontales et verticales", () => {
    expect(parsePathData("M1 2 L3 4 l1 1 H10 h-2 V0 v5 z")).toEqual([
      move(1, 2),
      line(3, 4),
      line(4, 5),
      line(10, 5),
      line(8, 5),
      line(8, 0),
      line(8, 5),
      close,
    ]);
  });

  it("répète implicitement : les paires après M sont des droites", () => {
    expect(parsePathData("M0 0 1 0 1 1 m1 1 1 0")).toEqual([
      move(0, 0),
      line(1, 0),
      line(1, 1),
      move(2, 2),
      line(3, 2),
    ]);
  });

  it("repart du début du sous-tracé après Z", () => {
    expect(parsePathData("M1 1 L2 1 Z l1 0 Z Z M5 5 Z")).toEqual([
      move(1, 1),
      line(2, 1),
      close,
      move(1, 1),
      line(2, 1),
      close,
      move(5, 5),
      close,
    ]);
  });

  it("lit les cubiques et reflète le contrôle pour S", () => {
    expect(parsePathData("M0 0 C0 1 2 1 2 0 S4 -1 4 0 s2 1 2 0 L9 9 S10 10 11 9")).toEqual([
      move(0, 0),
      { kind: "cubic", c1: vec2(0, 1), c2: vec2(2, 1), to: vec2(2, 0) },
      { kind: "cubic", c1: vec2(2, -1), c2: vec2(4, -1), to: vec2(4, 0) },
      { kind: "cubic", c1: vec2(4, 1), c2: vec2(6, 1), to: vec2(6, 0) },
      line(9, 9),
      { kind: "cubic", c1: vec2(9, 9), c2: vec2(10, 10), to: vec2(11, 9) },
    ]);
  });

  it("élève les quadratiques en cubiques et reflète le contrôle pour T", () => {
    expect(parsePathData("M0 0 Q3 3 6 0 T12 0 t6 0 C0 0 0 0 0 0 T3 0")).toEqual([
      move(0, 0),
      { kind: "cubic", c1: vec2(2, 2), c2: vec2(4, 2), to: vec2(6, 0) },
      { kind: "cubic", c1: vec2(8, -2), c2: vec2(10, -2), to: vec2(12, 0) },
      { kind: "cubic", c1: vec2(14, 2), c2: vec2(16, 2), to: vec2(18, 0) },
      { kind: "cubic", c1: vec2(0, 0), c2: vec2(0, 0), to: vec2(0, 0) },
      { kind: "cubic", c1: vec2(0, 0), c2: vec2(1, 0), to: vec2(3, 0) },
    ]);
  });

  it("lit les arcs, drapeaux collés compris, et applique les cas dégénérés", () => {
    expect(parsePathData("M0 0 a5 -5 90 0110 0 A0 3 0 0 0 20 0 A1 1 0 0 0 20 0")).toEqual([
      move(0, 0),
      {
        kind: "arc",
        rx: 5,
        ry: 5,
        rotation: Math.PI / 2,
        largeArc: false,
        sweep: true,
        to: vec2(10, 0),
      },
      line(20, 0),
    ]);
  });

  it.each([
    ["L1 1", "ne commence pas par M"],
    ["1 1", "nombre sans commande"],
    ["M0 0 Z 1 1", "nombre après Z"],
    ["M0 0 X1 1", "commande inconnue"],
    ["M0 0 L1", "argument manquant"],
    ["M0 0 A1 1 0 2 0 1 1", "drapeau invalide"],
  ])("refuse %j : %s (INVALID_SVG)", (data) => {
    expect(() => parsePathData(data)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_SVG }),
    );
  });
});
