import { describe, expect, it, vi } from "vitest";

import { IDENTITY_MATRIX, scalingMatrix } from "../../transform";
import { parseXml } from "../../xml";
import { ESvgImportWarningCode } from "../svg-import-warning-code";
import { collectPaths } from "./collect-paths";

/** Parcourt un SVG écrit en XML, unités utilisateur = millimètres. */
const collect = (source: string, matrix = IDENTITY_MATRIX) => {
  const warn = vi.fn();
  const paths = collectPaths(parseXml(source, { maxElements: 100 }), matrix, {
    tolerance: 0.001,
    maxPaths: 100,
    warn,
  });
  return { paths, warn };
};

describe("collectPaths", () => {
  it("lit les formes des groupes dans l'ordre du document, transformations composées", () => {
    const { paths } = collect(
      `<svg><g transform="translate(10 0)"><rect id="a" width="1" height="1"/><g transform="scale(2)"><rect id="b" width="1" height="1"/></g></g><svg x="5" y="5"><rect id="c" width="1" height="1"/></svg></svg>`,
    );
    expect(paths.map(({ element }) => element.attributes.get("id"))).toEqual(["a", "b", "c"]);
    expect(paths.map(({ path }) => path.anchors[2]?.position)).toEqual([
      { x: 11, y: 1 },
      { x: 12, y: 2 },
      { x: 6, y: 6 },
    ]);
  });

  it("classe les ancres d'après leurs poignées", () => {
    const { paths } = collect('<svg><circle r="5"/></svg>');
    expect(paths[0]?.path.anchors.every(({ kind }) => kind === "symmetric")).toBe(true);
  });

  it("ignore sans le dire les éléments sans rendu, masqués ou d'un autre espace de noms", () => {
    const { paths, warn } = collect(
      '<svg><title/><defs><rect width="1" height="1"/></defs><rect display="none" width="1" height="1"/><inkscape:grid/></svg>',
    );
    expect(paths).toEqual([]);
    expect(warn).not.toHaveBeenCalled();
  });

  it("signale les éléments non pris en charge, les styles et les tracés ouverts", () => {
    const { warn } = collect(
      '<svg><text id="t"/><style/><line x2="5"/><path d="M0 0 L1 0 M0 0 L1 0 L1 1 Z"/></svg>',
    );
    expect(warn.mock.calls).toEqual([
      [ESvgImportWarningCode.UNSUPPORTED_ELEMENT, "Élément « text » ignoré.", "text#t"],
      [ESvgImportWarningCode.STYLE_IGNORED, "Feuille de style ignorée.", "style"],
      [ESvgImportWarningCode.OPEN_PATH_IGNORED, "Tracé ouvert ignoré.", "line"],
      [ESvgImportWarningCode.OPEN_PATH_IGNORED, "Tracé ouvert ignoré.", "path"],
    ]);
  });

  it("signale les arcs elliptiques et les cercles déformés, pas les cercles", () => {
    expect(collect('<svg><ellipse rx="2" ry="1"/></svg>').warn).toHaveBeenCalledWith(
      ESvgImportWarningCode.ELLIPTIC_ARC_APPROXIMATED,
      expect.any(String),
      "ellipse",
    );
    expect(collect('<svg><circle r="1"/></svg>', scalingMatrix(2, 1)).warn).toHaveBeenCalledOnce();
    const circle = collect('<svg><circle r="1"/></svg>', scalingMatrix(2, 2));
    expect(circle.warn).not.toHaveBeenCalled();
    expect(circle.paths[0]?.path.anchors[0]?.arc?.radius).toBeCloseTo(2, 12);
  });
});
