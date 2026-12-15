import { describe, expect, it } from "vitest";

import { createCirclePath, createContour } from "../../create";
import { sequentialIds, square } from "../../test-utils";
import { vec2 } from "../../vector";
import { anchorSchema, contourSchema, pathSchema, vec2Schema } from "./geometry-schemas";

describe("vec2Schema", () => {
  it("accepte deux nombres finis et refuse le reste", () => {
    expect(vec2Schema.parse({ x: 1, y: -2 })).toEqual({ x: 1, y: -2 });
    expect(vec2Schema.safeParse({ x: 1, y: Number.POSITIVE_INFINITY }).success).toBe(false);
    expect(vec2Schema.safeParse({ x: "1", y: 2 }).success).toBe(false);
  });
});

describe("anchorSchema", () => {
  const [anchor] = createCirclePath(vec2(0, 0), 5, { createId: sequentialIds("c") }).anchors;

  it("accepte une ancre avec origine d'arc", () => {
    expect(anchorSchema.parse(anchor)).toEqual(anchor);
  });

  it("accepte une ancre verrouillée et refuse un verrou qui n'est pas booléen", () => {
    expect(anchorSchema.parse({ ...anchor, locked: true })).toEqual({ ...anchor, locked: true });
    expect(anchorSchema.safeParse({ ...anchor, locked: "oui" }).success).toBe(false);
  });

  it("refuse un identifiant vide, un type inconnu ou un arc dégénéré", () => {
    expect(anchorSchema.safeParse({ ...anchor, id: "" }).success).toBe(false);
    expect(anchorSchema.safeParse({ ...anchor, kind: "round" }).success).toBe(false);
    const flat = { ...anchor, arc: { ...anchor!.arc!, sweepAngle: 0 } };
    expect(anchorSchema.safeParse(flat).error?.issues[0]?.message).toBe(
      "Le balayage de l'arc est nul.",
    );
    expect(anchorSchema.safeParse({ ...anchor, arc: { ...anchor!.arc!, radius: 0 } }).success).toBe(
      false,
    );
  });
});

describe("pathSchema", () => {
  it("exige au moins deux ancres", () => {
    const path = square("a", vec2(0, 0), 1);
    expect(pathSchema.parse(path)).toEqual(path);
    expect(pathSchema.safeParse({ ...path, anchors: path.anchors.slice(0, 1) }).success).toBe(
      false,
    );
  });
});

describe("contourSchema", () => {
  it("accepte un contour troué", () => {
    const contour = createContour(square("o", vec2(0, 0), 10), [square("h", vec2(2, 2), 2, true)]);
    expect(contourSchema.parse(contour)).toEqual(contour);
  });

  it("refuse un tracé ouvert ou des identifiants d'ancres répétés", () => {
    const outer = square("o", vec2(0, 0), 10);
    const open = contourSchema.safeParse({ outer: { ...outer, closed: false }, holes: [] });
    expect(open.error?.issues[0]?.message).toMatch(/fermé/);
    const twice = contourSchema.safeParse({ outer, holes: [outer] });
    expect(twice.error?.issues[0]?.message).toMatch(/o0/);
  });
});
