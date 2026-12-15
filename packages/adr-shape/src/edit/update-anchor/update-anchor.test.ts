import { describe, expect, it } from "vitest";

import { createArcPath, createCirclePath, createPath, createAnchor } from "../../create";
import { EAnchorKind } from "../../path";
import { sequentialIds } from "../../test-utils";
import { vec2 } from "../../vector";
import { locateAnchor, relaxedKind, updateAnchor, withoutArc } from "./update-anchor";

const circle = createCirclePath(vec2(0, 0), 10, { createId: sequentialIds() });

describe("withoutArc", () => {
  it("retire l'origine d'arc et garde une ancre sans arc telle quelle", () => {
    const [first] = circle.anchors;
    expect(first?.arc).toBeDefined();
    expect(withoutArc(first!)).not.toHaveProperty("arc");
    const plain = createAnchor(vec2(0, 0));
    expect(withoutArc(plain)).toBe(plain);
  });

  it("garde le verrou de l'ancre", () => {
    const [first] = circle.anchors;
    expect(withoutArc({ ...first!, locked: true })).toEqual({
      id: first!.id,
      position: first!.position,
      handleIn: first!.handleIn,
      handleOut: first!.handleOut,
      kind: first!.kind,
      locked: true,
    });
  });
});

describe("updateAnchor", () => {
  it("efface les arcs des deux segments quand l'ancre bouge", () => {
    const anchor = circle.anchors[0]!;
    const next = updateAnchor(circle, 0, { ...anchor, position: vec2(11, 0) });
    expect(next.anchors[0]?.arc).toBeUndefined();
    expect(next.anchors.at(-1)?.arc).toBeUndefined();
    expect(next.anchors[1]).toBe(circle.anchors[1]);
  });

  it("n'efface que l'arc du segment dont la poignée change", () => {
    const anchor = circle.anchors[1]!;
    const outOnly = updateAnchor(circle, 1, { ...anchor, handleOut: vec2(0, 0) });
    expect(outOnly.anchors[1]?.arc).toBeUndefined();
    expect(outOnly.anchors[0]?.arc).toBeDefined();
    const inOnly = updateAnchor(circle, 1, { ...anchor, handleIn: vec2(0, 0) });
    expect(inOnly.anchors[1]?.arc).toBeDefined();
    expect(inOnly.anchors[0]?.arc).toBeUndefined();
  });

  it("garde les arcs si seule la nature de l'ancre change", () => {
    const anchor = circle.anchors[2]!;
    const next = updateAnchor(circle, 2, { ...anchor, kind: EAnchorKind.SMOOTH });
    expect(next.anchors[2]?.arc).toBeDefined();
    expect(next.anchors[1]?.arc).toBeDefined();
  });

  it("n'a pas de segment entrant au début d'un tracé ouvert", () => {
    const arc = createArcPath({ center: vec2(0, 0), radius: 5, startAngle: 0, sweepAngle: 1 });
    const anchor = arc.anchors[0]!;
    const next = updateAnchor(arc, 0, { ...anchor, position: vec2(6, 0) });
    expect(next.anchors[0]?.arc).toBeUndefined();
    expect(next.anchors.at(-1)).toBe(arc.anchors.at(-1));
  });

  it("gère un tracé fermé d'une seule ancre", () => {
    const single = createPath(
      [createAnchor(vec2(0, 0), { handleOut: vec2(1, 1), handleIn: vec2(-1, 1) })],
      true,
    );
    const next = updateAnchor(single, 0, { ...single.anchors[0]!, position: vec2(1, 0) });
    expect(next.anchors).toHaveLength(1);
  });
});

describe("locateAnchor", () => {
  it("renvoie l'index et l'ancre", () => {
    expect(locateAnchor(circle, "a2")).toEqual({ index: 2, anchor: circle.anchors[2] });
  });
});

describe("relaxedKind", () => {
  it("assouplit SYMMETRIC et SHARP, garde les autres", () => {
    expect(relaxedKind(EAnchorKind.SYMMETRIC)).toBe(EAnchorKind.SMOOTH);
    expect(relaxedKind(EAnchorKind.SHARP)).toBe(EAnchorKind.CORNER);
    expect(relaxedKind(EAnchorKind.SMOOTH)).toBe(EAnchorKind.SMOOTH);
    expect(relaxedKind(EAnchorKind.CORNER)).toBe(EAnchorKind.CORNER);
  });
});
