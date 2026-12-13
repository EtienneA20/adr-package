import { describe, expect, it } from "vitest";

import { EAnchorKind } from "../../path";
import { vec2 } from "../../vector";
import { createAnchor } from "./create-anchor";

describe("createAnchor", () => {
  it("crée une ancre SHARP à poignées nulles par défaut", () => {
    expect(createAnchor(vec2(1, 2), { id: "a" })).toEqual({
      id: "a",
      position: { x: 1, y: 2 },
      handleIn: { x: 0, y: 0 },
      handleOut: { x: 0, y: 0 },
      kind: EAnchorKind.SHARP,
    });
  });

  it("choisit CORNER dès qu'une poignée est fournie", () => {
    expect(createAnchor(vec2(0, 0), { id: "a", handleOut: vec2(3, 0) }).kind).toBe(
      EAnchorKind.CORNER,
    );
    expect(createAnchor(vec2(0, 0), { id: "a", handleIn: vec2(3, 0) }).kind).toBe(
      EAnchorKind.CORNER,
    );
  });

  it("respecte le type et l'origine d'arc fournis", () => {
    const arc = { center: vec2(0, 0), radius: 1, startAngle: 0, sweepAngle: 1 };
    const anchor = createAnchor(vec2(1, 0), { id: "a", kind: EAnchorKind.SMOOTH, arc });
    expect(anchor.kind).toBe(EAnchorKind.SMOOTH);
    expect(anchor.arc).toBe(arc);
  });

  it("produit l'identifiant avec le générateur fourni", () => {
    expect(createAnchor(vec2(0, 0), { createId: () => "gen" }).id).toBe("gen");
  });

  it("n'ajoute pas de clé arc quand il n'y en a pas", () => {
    expect("arc" in createAnchor(vec2(0, 0), { id: "a" })).toBe(false);
  });
});
