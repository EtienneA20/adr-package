import { describe, expectTypeOf, it } from "vitest";

import type { IShapeDocument } from "../../document";
import type { SelectionItem } from "../../selection";
import type { IConfiguratorIssue, IConfiguratorStep } from "./configurator-step";

describe("IConfiguratorStep", () => {
  it("décrit l'étape, sa partie du document, sa validation et son affichage", () => {
    expectTypeOf<IConfiguratorStep["id"]>().toEqualTypeOf<string>();
    expectTypeOf<IConfiguratorStep["partIds"]>().toEqualTypeOf<readonly string[] | undefined>();
    expectTypeOf<NonNullable<IConfiguratorStep["validate"]>>().toEqualTypeOf<
      (document: IShapeDocument) => readonly IConfiguratorIssue[]
    >();
    expectTypeOf<NonNullable<IConfiguratorStep["isVisible"]>>().returns.toEqualTypeOf<boolean>();
  });
});

describe("IConfiguratorIssue", () => {
  it("porte un message et un élément facultatif", () => {
    expectTypeOf<IConfiguratorIssue["message"]>().toEqualTypeOf<string>();
    expectTypeOf<IConfiguratorIssue["target"]>().toEqualTypeOf<SelectionItem | undefined>();
  });
});
