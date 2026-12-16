import { describe, expect, it } from "vitest";

import { createPolylinePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { vec2 } from "../../vector";
import { parseSections, sectionsToText } from "./sections-text";

const TEXT =
  '[{"position":0,"points":[[-1,-2],[1,-2],[0,2]]},{"position":1,"points":[[-1,0],[1,0],[0,1]]}]';

describe("sectionsToText", () => {
  it("écrit la position et les sommets de chaque section", () => {
    const path = createPolylinePath([vec2(-1, -2), vec2(1, -2), vec2(0, 2)]);
    expect(sectionsToText([{ position: 0, path }])).toBe(
      '[{"position":0,"points":[[-1,-2],[1,-2],[0,2]]}]',
    );
  });
});

describe("parseSections", () => {
  it("relit des sections fermées faites de droites", () => {
    const sections = parseSections(TEXT, "invalide");
    expect(sections).toHaveLength(2);
    expect(sections[1]?.position).toBe(1);
    expect(sections[0]?.path.closed).toBe(true);
    expect(sectionsToText(sections)).toBe(TEXT);
  });

  it.each([
    ["un texte illisible", "[{"],
    ["un objet seul", '{"position":0}'],
    ["une entrée nulle", "[null]"],
    ["une position absente", '[{"points":[[0,0],[1,0],[0,1]]}]'],
    ["moins de trois points", '[{"position":0,"points":[[0,0],[1,0]]}]'],
    ["un point mal formé", '[{"position":0,"points":[[0,0],[1,0],[0,"a"]]}]'],
    ["un point à trois coordonnées", '[{"position":0,"points":[[0,0],[1,0],[0,1,2]]}]'],
  ])("refuse %s", (_case, text) => {
    expect(() => parseSections(text, "Sections invalides")).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.INVALID_ARGUMENT,
        message: "Sections invalides",
      }),
    );
  });
});
