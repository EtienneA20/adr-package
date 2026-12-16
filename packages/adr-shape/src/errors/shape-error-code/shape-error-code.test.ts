import { describe, expect, expectTypeOf, it } from "vitest";

import { EShapeErrorCode } from "./shape-error-code";

describe("EShapeErrorCode", () => {
  it("expose des codes stables en kebab-case", () => {
    expect(Object.values(EShapeErrorCode)).toEqual([
      "invalid-argument",
      "invalid-parameter",
      "anchor-not-found",
      "invalid-path",
      "singular-matrix",
      "part-not-found",
      "named-point-not-found",
      "duplicate-id",
      "invalid-placement",
      "invalid-document",
      "unsupported-schema-version",
      "invalid-svg",
      "dimension-not-found",
      "reference-not-found",
      "not-drivable",
      "step-not-found",
      "step-not-reachable",
      "step-invalid",
      "invalid-draft",
      "invalid-volume",
      "material-not-found",
      "material-in-use",
      "invalid-dxf",
    ]);
  });

  it("définit le type union des valeurs", () => {
    expectTypeOf<EShapeErrorCode>().toEqualTypeOf<
      | "invalid-argument"
      | "invalid-parameter"
      | "anchor-not-found"
      | "invalid-path"
      | "singular-matrix"
      | "part-not-found"
      | "named-point-not-found"
      | "duplicate-id"
      | "invalid-placement"
      | "invalid-document"
      | "unsupported-schema-version"
      | "invalid-svg"
      | "dimension-not-found"
      | "reference-not-found"
      | "not-drivable"
      | "step-not-found"
      | "step-not-reachable"
      | "step-invalid"
      | "invalid-draft"
      | "invalid-volume"
      | "material-not-found"
      | "material-in-use"
      | "invalid-dxf"
    >();
  });
});
