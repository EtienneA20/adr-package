import { describe, expect, it } from "vitest";

import { svgElementLabel, svgElementName } from "./svg-element-name";

describe("svgElementName", () => {
  it("retire le préfixe svg et écarte les autres espaces de noms", () => {
    expect(svgElementName("path")).toBe("path");
    expect(svgElementName("svg:path")).toBe("path");
    expect(svgElementName("inkscape:label")).toBeUndefined();
  });
});

describe("svgElementLabel", () => {
  it("ajoute l'identifiant s'il existe", () => {
    expect(svgElementLabel("text", "titre")).toBe("text#titre");
    expect(svgElementLabel("text", undefined)).toBe("text");
  });
});
