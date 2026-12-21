import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { stableStringify } from "./stable-stringify";

/** Copie d'une valeur JSON dont les clés de chaque objet sont insérées dans l'ordre inverse. */
function reversedKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(reversedKeys);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .reverse()
        .map(([key, item]) => [key, reversedKeys(item)]),
    );
  }
  return value;
}

describe("stableStringify", () => {
  it("trie les clés, arrondit les nombres et indente de 2 espaces", () => {
    expect(stableStringify({ b: [1, { d: true, c: null }], a: 0.1 + 0.2, e: "x" })).toBe(
      [
        "{",
        '  "a": 0.3,',
        '  "b": [',
        "    1,",
        "    {",
        '      "c": null,',
        '      "d": true',
        "    }",
        "  ],",
        '  "e": "x"',
        "}",
      ].join("\n"),
    );
  });

  it("écrit sur une ligne avec indent 0, et les conteneurs vides tels quels", () => {
    expect(stableStringify({ z: [], y: {}, "10": 1, "2": 2 }, { indent: 0 })).toBe(
      '{"10":1,"2":2,"y":{},"z":[]}',
    );
  });

  it("écrit −0 comme 0, omet les propriétés undefined et accepte un objet sans prototype", () => {
    const bare = Object.assign(Object.create(null) as object, { a: -0, b: undefined });
    expect(stableStringify(bare, { indent: 0 })).toBe('{"a":0}');
  });

  it("respecte le nombre de décimales demandé", () => {
    expect(stableStringify([1.23456789, 2.5e-7, -1e-9], { decimals: 3, indent: 0 })).toBe(
      "[1.235,0,0]",
    );
    expect(stableStringify(1.23456789)).toBe("1.234568");
  });

  it("accepte une même valeur référencée deux fois", () => {
    const shared = { x: 1 };
    expect(stableStringify({ a: shared, b: shared }, { indent: 0 })).toBe(
      '{"a":{"x":1},"b":{"x":1}}',
    );
  });

  it("ne dépend pas de l'ordre d'insertion des clés et reste stable après relecture", async () => {
    await fc.assert(
      fc.property(fc.jsonValue(), (value) => {
        const text = stableStringify(value);
        expect(stableStringify(reversedKeys(value))).toBe(text);
        expect(stableStringify(JSON.parse(text))).toBe(text);
      }),
    );
  });

  it("lève INVALID_ARGUMENT pour une valeur qui n'est pas du JSON", () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    class Point {
      x = 1;
    }
    for (const value of [
      () => 1,
      Symbol("s"),
      10n,
      [undefined],
      { n: Number.NaN },
      { n: Number.POSITIVE_INFINITY },
      new Date(0),
      new Map(),
      new Point(),
      circular,
      undefined,
    ]) {
      expect(() => stableStringify(value)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
      );
    }
  });

  it("indique le chemin de la valeur fautive", () => {
    expect(() => stableStringify({ metadata: { list: [1, () => 2] } })).toThrow(
      expect.objectContaining({ details: { path: "metadata.list[1]" } }),
    );
  });

  it("lève INVALID_ARGUMENT pour des options hors limites", () => {
    for (const options of [{ decimals: -1 }, { decimals: 16 }, { decimals: 1.5 }, { indent: 11 }]) {
      expect(() => stableStringify(1, options)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
      );
    }
  });

  it("lève INVALID_ARGUMENT au-delà de 200 niveaux d'imbrication", () => {
    let value: unknown = 1;
    for (let level = 0; level < 10_000; level++) value = { a: value };
    expect(() => stableStringify(value)).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.INVALID_ARGUMENT,
        message: expect.stringContaining("plus de 200 niveaux") as string,
      }),
    );
  });
});
