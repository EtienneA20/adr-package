import { describe, expect, it } from "vitest";

import { EShapeErrorCode, ShapeError } from "../../errors";
import { assertArgument, assertFinite, assertParameter, assertPositive } from "./assert-argument";

describe("assertFinite", () => {
  it("accepte un nombre fini", () => {
    expect(() => {
      assertFinite(-3.5, "x");
    }).not.toThrow();
  });

  it.each([Number.NaN, Number.POSITIVE_INFINITY])("refuse %s", (value) => {
    expect(() => {
      assertFinite(value, "x");
    }).toThrow(expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }));
  });
});

describe("assertPositive", () => {
  it("accepte un nombre strictement positif", () => {
    expect(() => {
      assertPositive(0.001, "tolerance");
    }).not.toThrow();
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])("refuse %s", (value) => {
    expect(() => {
      assertPositive(value, "tolerance");
    }).toThrow(ShapeError);
  });

  it("nomme le paramètre dans le message", () => {
    expect(() => {
      assertPositive(0, "tolerance");
    }).toThrow("« tolerance » doit être un nombre strictement positif (reçu : 0).");
  });
});

describe("assertParameter", () => {
  it.each([0, 0.5, 1])("accepte t = %s", (t) => {
    expect(() => {
      assertParameter(t);
    }).not.toThrow();
  });

  it.each([-0.1, 1.1, Number.NaN])("refuse t = %s", (t) => {
    expect(() => {
      assertParameter(t);
    }).toThrow(expect.objectContaining({ code: EShapeErrorCode.INVALID_PARAMETER }));
  });
});

describe("assertArgument", () => {
  it("accepte une condition vraie", () => {
    expect(() => {
      assertArgument(true, "decimals", 3, "un entier de 0 à 15");
    }).not.toThrow();
  });

  it("lève INVALID_ARGUMENT avec la règle attendue", () => {
    expect(() => {
      assertArgument(false, "decimals", 16, "un entier de 0 à 15");
    }).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.INVALID_ARGUMENT,
        message: "« decimals » doit être un entier de 0 à 15 (reçu : 16).",
        details: { name: "decimals", value: 16 },
      }),
    );
  });
});
