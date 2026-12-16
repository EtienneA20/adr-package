import { describe, expectTypeOf, it } from "vitest";

import type { IMatrix2D } from "../../transform";
import type { EMeshGroupKind } from "../mesh-group-kind";
import type { IDocumentMesh, IMeshData, IMeshGroup, IPartMesh } from "./mesh-data";

describe("IMeshData", () => {
  it("range le maillage en tableaux typés et en zones", () => {
    expectTypeOf<IMeshData["positions"]>().toEqualTypeOf<Float32Array>();
    expectTypeOf<IMeshData["indices"]>().toEqualTypeOf<Uint32Array>();
    expectTypeOf<IMeshGroup["kind"]>().toEqualTypeOf<EMeshGroupKind>();
  });

  it("associe chaque pièce maillée à son placement", () => {
    expectTypeOf<IPartMesh["matrix"]>().toEqualTypeOf<IMatrix2D>();
    expectTypeOf<IDocumentMesh["parts"]>().toEqualTypeOf<readonly IPartMesh[]>();
  });
});
