import { describe, expect, expectTypeOf, it } from "vitest";

import type { IConfiguratorIssue, IConfiguratorStep } from "../configurator-step";
import { EStepStatus, type IStepStatus } from "./step-status";

describe("EStepStatus", () => {
  it("expose des valeurs stables", () => {
    expect(Object.values(EStepStatus)).toEqual(["untouched", "modified", "valid", "error"]);
    expectTypeOf<EStepStatus>().toEqualTypeOf<"untouched" | "modified" | "valid" | "error">();
  });
});

describe("IStepStatus", () => {
  it("porte l'étape, son statut, ses problèmes et sa navigation", () => {
    expectTypeOf<IStepStatus["step"]>().toEqualTypeOf<IConfiguratorStep>();
    expectTypeOf<IStepStatus["issues"]>().toEqualTypeOf<readonly IConfiguratorIssue[]>();
    expectTypeOf<IStepStatus["reachable"]>().toEqualTypeOf<boolean>();
  });
});
