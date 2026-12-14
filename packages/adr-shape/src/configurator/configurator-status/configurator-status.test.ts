import { describe, expect, it } from "vitest";

import { configuredDocument, STEPS, withMetadata, withWidth } from "../../test-utils";
import { createConfiguratorState } from "../configurator-state";
import { EStepStatus } from "../step-status";
import { configuratorStatus } from "./configurator-status";

const document = configuredDocument();
const statusesOf = (statuses: ReturnType<typeof configuratorStatus>) =>
  statuses.map(({ step, status, active, reachable }) => [step.id, status, active, reachable]);

describe("configuratorStatus", () => {
  it("ouvre la première étape affichée, seule atteignable", () => {
    const state = createConfiguratorState(STEPS, document);
    expect(statusesOf(configuratorStatus(STEPS, state, document))).toEqual([
      ["forme", EStepStatus.UNTOUCHED, true, true],
      ["finition", EStepStatus.UNTOUCHED, false, false],
    ]);
  });

  it("passe l'étape courante à « modifiée » quand sa partie du document change", () => {
    const state = createConfiguratorState(STEPS, document);
    const [forme] = configuratorStatus(STEPS, state, withWidth(document, 120));
    expect(forme?.status).toBe(EStepStatus.MODIFIED);
    const [unchanged] = configuratorStatus(STEPS, state, withMetadata(document, { x: 1 }));
    expect(unchanged?.status).toBe(EStepStatus.UNTOUCHED);
  });

  it("ne signale pas en erreur l'étape courante jamais validée", () => {
    const state = createConfiguratorState(STEPS, document);
    const [forme] = configuratorStatus(STEPS, state, withWidth(document, 20));
    expect(forme).toMatchObject({
      status: EStepStatus.MODIFIED,
      issues: [{ message: "Largeur minimale : 50 mm." }],
    });
  });

  it("affiche l'étape conditionnelle quand sa condition est remplie", () => {
    const state = createConfiguratorState(STEPS, document);
    const shown = withMetadata(document, { pied: true });
    expect(configuratorStatus(STEPS, state, shown).map(({ step }) => step.id)).toEqual([
      "forme",
      "finition",
      "pied",
    ]);
  });

  it("rend la dernière étape affichée qui précède une étape courante masquée", () => {
    const shown = withMetadata(document, { pied: true });
    const state = { activeStepId: "pied", visited: {}, validated: {} };
    const statuses = configuratorStatus(STEPS, state, document);
    expect(statuses.find(({ active }) => active)?.step.id).toBe("finition");
    expect(configuratorStatus(STEPS, state, shown).find(({ active }) => active)?.step.id).toBe(
      "pied",
    );
    const unknown = { ...state, activeStepId: "inconnue" };
    expect(configuratorStatus(STEPS, unknown, document).find(({ active }) => active)?.step.id).toBe(
      "forme",
    );
  });

  it("ne rend rien quand aucune étape n'est affichée", () => {
    const hidden = [{ id: "x", title: "X", isVisible: () => false }];
    expect(
      configuratorStatus(hidden, { activeStepId: "x", visited: {}, validated: {} }, document),
    ).toEqual([]);
  });
});
