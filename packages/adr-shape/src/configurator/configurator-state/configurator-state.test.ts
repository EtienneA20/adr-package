import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { configuredDocument, STEPS, withMetadata } from "../../test-utils";
import { createConfiguratorState } from "./configurator-state";

const document = configuredDocument();

describe("createConfiguratorState", () => {
  it("ouvre la première étape affichée, sans étape validée", () => {
    const state = createConfiguratorState(STEPS, document);
    expect(state.activeStepId).toBe("forme");
    expect(Object.keys(state.visited)).toEqual(["forme"]);
    expect(state.validated).toEqual({});
  });

  it("saute une première étape masquée", () => {
    const steps = [STEPS[2], STEPS[0]].filter((step) => step !== undefined);
    expect(createConfiguratorState(steps, document).activeStepId).toBe("forme");
    expect(
      createConfiguratorState(steps, withMetadata(document, { pied: true })).activeStepId,
    ).toBe("pied");
  });

  it("refuse une étape sans identifiant, deux étapes de même identifiant ou aucune étape affichée", () => {
    expect(() => createConfiguratorState([{ id: "", title: "?" }], document)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
    expect(() =>
      createConfiguratorState([...STEPS, { id: "forme", title: "Bis" }], document),
    ).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.DUPLICATE_ID,
        message: "L'étape « forme » est déclarée deux fois.",
      }),
    );
    expect(() => createConfiguratorState([], document)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.STEP_NOT_FOUND }),
    );
  });
});
