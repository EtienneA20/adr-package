import { describe, expect, it } from "vitest";

import { applyCommand, EShapeCommandType } from "../../command";
import { configuredDocument, dimensionDocument, withMetadata, withWidth } from "../../test-utils";
import { stepFingerprint } from "./step-fingerprint";

const document = configuredDocument();

describe("stepFingerprint", () => {
  it("rend 8 caractères hexadécimaux stables", () => {
    const fingerprint = stepFingerprint({ id: "x", title: "X" }, document);
    expect(fingerprint).toMatch(/^[0-9a-f]{8}$/);
    expect(stepFingerprint({ id: "x", title: "X" }, configuredDocument())).toBe(fingerprint);
  });

  it("ne suit que les pièces de l'étape et leurs cotes", () => {
    const step = { id: "x", title: "X", partIds: ["pied"] };
    expect(stepFingerprint(step, withWidth(document, 120))).toBe(stepFingerprint(step, document));
    const whole = { id: "y", title: "Y" };
    expect(stepFingerprint(whole, withWidth(document, 120))).not.toBe(
      stepFingerprint(whole, document),
    );
  });

  it("suit la valeur choisie par select, absente comprise", () => {
    const step = {
      id: "x",
      title: "X",
      select: (target: typeof document) => target.metadata.finition,
    };
    const before = stepFingerprint(step, document);
    expect(stepFingerprint(step, withMetadata(document, { autre: 1 }))).toBe(before);
    expect(stepFingerprint(step, withMetadata(document, { finition: "mat" }))).not.toBe(before);
  });

  it("suit les cotes des pièces de l'étape", () => {
    const dimensioned = dimensionDocument();
    const step = { id: "x", title: "X", partIds: ["a"] };
    const without = applyCommand(dimensioned, {
      type: EShapeCommandType.REMOVE_DIMENSION,
      dimensionId: "largeur",
    }).document;
    expect(stepFingerprint(step, without)).not.toBe(stepFingerprint(step, dimensioned));
  });
});
