import { describe, expect, it } from "vitest";

import type { IShapeDocument } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { parseShapeDocument } from "../../schema";
import { configuredDocument, STEPS } from "../../test-utils";
import { createConfiguratorState } from "../configurator-state";
import { type IConfiguratorDraft, parseDraft, serializeDraft } from "./configurator-draft";

const document = configuredDocument();
const draft: IConfiguratorDraft = {
  document,
  state: createConfiguratorState(STEPS, document),
  savedAt: "2026-12-14T10:00:00.000Z",
};
const asDocument = (input: unknown) => input as IShapeDocument;

describe("serializeDraft et parseDraft", () => {
  it("relisent le brouillon écrit, document validé par le schéma", () => {
    const text = serializeDraft(draft);
    expect(serializeDraft(draft)).toBe(text);
    expect(parseDraft(text, parseShapeDocument)).toEqual(draft);
  });

  it("refusent un texte qui n'est pas un brouillon (INVALID_DRAFT)", () => {
    const valid = JSON.parse(serializeDraft(draft)) as Record<string, unknown>;
    const cases = [
      "{pas du json",
      "[]",
      "null",
      JSON.stringify({ ...valid, format: "autre" }),
      JSON.stringify({ ...valid, version: 2 }),
      JSON.stringify({ ...valid, savedAt: 1 }),
      JSON.stringify({ ...valid, state: { ...draft.state, activeStepId: 3 } }),
      JSON.stringify({ ...valid, state: { ...draft.state, visited: { forme: 1 } } }),
      JSON.stringify({ ...valid, state: { ...draft.state, validated: [] } }),
    ];
    for (const text of cases) {
      expect(() => parseDraft(text, asDocument)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_DRAFT }),
      );
    }
    expect(() => parseDraft("{", asDocument)).toThrow(
      "Brouillon illisible : le texte n'est pas du JSON.",
    );
  });

  it("propagent l'erreur de lecture du document", () => {
    const raw = JSON.parse(serializeDraft(draft)) as { document: Record<string, unknown> };
    const text = JSON.stringify({ ...raw, document: { ...raw.document, schemaVersion: 99 } });
    expect(() => parseDraft(text, parseShapeDocument)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.UNSUPPORTED_SCHEMA_VERSION }),
    );
  });
});
