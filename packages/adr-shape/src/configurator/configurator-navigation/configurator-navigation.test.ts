import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { configuredDocument, STEPS, withMetadata, withWidth } from "../../test-utils";
import { createConfiguratorState } from "../configurator-state";
import { configuratorStatus } from "../configurator-status";
import { EStepStatus } from "../step-status";
import {
  goToStep,
  isConfiguratorComplete,
  nextStep,
  previousStep,
} from "./configurator-navigation";

const document = configuredDocument();
const statusOf = (state: ReturnType<typeof createConfiguratorState>, target = document) =>
  configuratorStatus(STEPS, state, target).map(({ step, status }) => [step.id, status]);

describe("nextStep", () => {
  it("valide l'étape courante et ouvre la suivante", () => {
    const state = nextStep(STEPS, createConfiguratorState(STEPS, document), document);
    expect(state.activeStepId).toBe("finition");
    expect(statusOf(state)).toEqual([
      ["forme", EStepStatus.VALID],
      ["finition", EStepStatus.UNTOUCHED],
    ]);
  });

  it("refuse une étape qui a des problèmes (STEP_INVALID), problèmes en détail", () => {
    const narrow = withWidth(document, 20);
    expect(() => nextStep(STEPS, createConfiguratorState(STEPS, narrow), narrow)).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.STEP_INVALID,
        message: "L'étape « Forme » n'est pas valide : Largeur minimale : 50 mm.",
        details: { stepId: "forme", issues: [{ message: "Largeur minimale : 50 mm." }] },
      }),
    );
  });

  it("valide seulement la dernière étape, puis le configurateur est complet", () => {
    const chosen = withMetadata(document, { finition: "brossé" });
    let state = nextStep(STEPS, createConfiguratorState(STEPS, chosen), chosen);
    expect(isConfiguratorComplete(STEPS, state, chosen)).toBe(false);
    state = nextStep(STEPS, state, chosen);
    expect(state.activeStepId).toBe("finition");
    expect(isConfiguratorComplete(STEPS, state, chosen)).toBe(true);
  });

  it("lève STEP_NOT_FOUND quand aucune étape n'est affichée", () => {
    const hidden = [{ id: "x", title: "X", isVisible: () => false }];
    const state = { activeStepId: "x", visited: {}, validated: {} };
    expect(() => nextStep(hidden, state, document)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.STEP_NOT_FOUND }),
    );
    expect(() => previousStep(hidden, state, document)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.STEP_NOT_FOUND }),
    );
    expect(isConfiguratorComplete(hidden, state, document)).toBe(false);
  });
});

describe("statut au fil des modifications", () => {
  it("repasse une étape validée à « modifiée », puis « valide » si la modification est annulée", () => {
    const state = nextStep(STEPS, createConfiguratorState(STEPS, document), document);
    expect(statusOf(state, withWidth(document, 120))[0]).toEqual(["forme", EStepStatus.MODIFIED]);
    expect(statusOf(state, document)[0]).toEqual(["forme", EStepStatus.VALID]);
  });

  it("signale en erreur une étape validée rendue invalide, ou quittée avec des problèmes", () => {
    let state = nextStep(STEPS, createConfiguratorState(STEPS, document), document);
    expect(statusOf(state, withWidth(document, 20))[0]).toEqual(["forme", EStepStatus.ERROR]);
    state = previousStep(STEPS, state, document);
    expect(state.activeStepId).toBe("forme");
    expect(statusOf(state)[1]).toEqual(["finition", EStepStatus.ERROR]);
  });
});

describe("goToStep", () => {
  it("ouvre une étape validée ou la première étape non validée", () => {
    const chosen = withMetadata(document, { finition: "brossé" });
    let state = nextStep(STEPS, createConfiguratorState(STEPS, chosen), chosen);
    state = goToStep(STEPS, state, chosen, "forme");
    expect(state.activeStepId).toBe("forme");
    state = goToStep(STEPS, state, chosen, "finition");
    expect(state.activeStepId).toBe("finition");
    expect(state.visited).toHaveProperty("finition");
  });

  it("refuse une étape au-delà de la première non validée (STEP_NOT_REACHABLE)", () => {
    const state = createConfiguratorState(STEPS, document);
    expect(() => goToStep(STEPS, state, document, "finition")).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.STEP_NOT_REACHABLE,
        message:
          "L'étape « Finition » n'est pas encore accessible : validez d'abord les étapes précédentes.",
      }),
    );
  });

  it("refuse une étape inconnue ou masquée (STEP_NOT_FOUND)", () => {
    const state = createConfiguratorState(STEPS, document);
    for (const stepId of ["inconnue", "pied"]) {
      expect(() => goToStep(STEPS, state, document, stepId)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.STEP_NOT_FOUND, details: { stepId } }),
      );
    }
  });
});

describe("previousStep", () => {
  it("rend l'état tel quel sur la première étape", () => {
    const state = createConfiguratorState(STEPS, document);
    expect(previousStep(STEPS, state, document)).toBe(state);
  });
});
