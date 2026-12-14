import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import type { IXmlElement } from "../xml-element";
import { parseXml } from "./parse-xml";

const parse = (source: string, maxElements = 100) => parseXml(source, { maxElements });

/** Forme lisible d'un élément : nom, attributs, enfants. */
const shape = (element: IXmlElement): unknown => ({
  name: element.name,
  attributes: Object.fromEntries(element.attributes),
  children: element.children.map(shape),
});

describe("parseXml", () => {
  it("lit la racine, ses attributs et ses descendants, sans le texte", () => {
    const root = parse(
      `<?xml version="1.0"?>\n<!-- en-tête -->\n<svg width="10mm" viewBox='0 0 10 10'>texte<g id="a"><path d="M0 0"/></g><rect /></svg>\n`,
    );
    expect(shape(root)).toEqual({
      name: "svg",
      attributes: { width: "10mm", viewBox: "0 0 10 10" },
      children: [
        {
          name: "g",
          attributes: { id: "a" },
          children: [{ name: "path", attributes: { d: "M0 0" }, children: [] }],
        },
        { name: "rect", attributes: {}, children: [] },
      ],
    });
  });

  it("accepte une racine auto-fermante et des espaces autour du signe égal", () => {
    expect(shape(parse(`<svg a = "1"\n/>`))).toEqual({
      name: "svg",
      attributes: { a: "1" },
      children: [],
    });
  });

  it("garde les noms qualifiés et décode les valeurs", () => {
    const root = parse(`<svg:svg xmlns:svg="u"><svg:path data-name="a &amp; b"/></svg:svg>`);
    expect(root.name).toBe("svg:svg");
    expect(root.children[0]?.attributes.get("data-name")).toBe("a & b");
  });

  it("range __proto__ comme un attribut ordinaire", () => {
    const root = parse(`<svg __proto__="x"/>`);
    expect(root.attributes.get("__proto__")).toBe("x");
    expect(Object.getPrototypeOf({})).toBe(Object.prototype);
  });

  it("saute commentaires, CDATA, instructions et DOCTYPE à sous-ensemble interne", () => {
    const root = parse(
      `<!DOCTYPE svg [ <!ENTITY a "]>"> <!ENTITY b '[x'> ]><svg><![CDATA[<g>]]><?pi x?><!-- <g> --><g/></svg>`,
    );
    expect(root.children.map(({ name }) => name)).toEqual(["g"]);
  });

  it("ne développe aucune entité déclarée dans la DTD (INVALID_SVG)", () => {
    expect(() => parse(`<!DOCTYPE svg [<!ENTITY x "y">]><svg a="&x;"/>`)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_SVG }),
    );
  });

  it("lit une imbrication profonde sans épuiser la pile", () => {
    const depth = 20_000;
    const root = parse(`${"<g>".repeat(depth)}${"</g>".repeat(depth)}`, depth);
    let level = 0;
    for (let node: IXmlElement | undefined = root; node; node = node.children[0]) level += 1;
    expect(level).toBe(depth);
  });

  it.each([
    ["", "racine absente"],
    ["texte seul", "racine absente"],
    ["</svg>", "fermeture sans ouverture"],
    ["<svg>", "élément non fermé"],
    ["<svg><g></svg>", "fermeture qui ne correspond pas"],
    ["<svg></svg x>", "fermeture mal formée"],
    ["<svg/><g/>", "deux racines"],
    ["<svg a=1/>", "valeur sans guillemets"],
    ['<svg a="1/>', "valeur non terminée"],
    ['<svg a="<"/>', "« < » dans une valeur"],
    ['<svg a="1" a="2"/>', "attribut répété"],
    ['<svg a="1"b="2"/>', "attributs collés"],
    ["<svg a/>", "signe égal manquant"],
    ['<svg ="1"/>', "nom d'attribut manquant"],
    ["< svg/>", "nom d'élément manquant"],
    ["<!-- sans fin <svg/>", "commentaire non terminé"],
    ["<!DOCTYPE svg [ <svg/>", "DOCTYPE non terminé"],
  ])("refuse %j : %s (INVALID_SVG)", (source) => {
    expect(() => parse(source)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_SVG }),
    );
  });

  it("refuse un document qui dépasse la limite d'éléments (INVALID_SVG)", () => {
    expect(() => parse("<svg><g/><g/></svg>", 2)).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.INVALID_SVG,
        message: expect.stringContaining("plus de 2 éléments") as unknown,
      }),
    );
  });
});
