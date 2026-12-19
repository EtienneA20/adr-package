import { describe, expect, it } from "vitest";

import {
  DEFAULT_ARC_TOLERANCE,
  DEFAULT_FIT_TOLERANCE,
  DEFAULT_FLATTEN_TOLERANCE,
  DEFAULT_MIN_SEGMENT_LENGTH,
  DEFAULT_MIN_THICKNESS,
  DEFAULT_PRECISION,
  EPSILON,
  MAX_COORDINATE,
} from "./tolerances";

/** Précision exigée par la spécification (§ 11), en millimètres. */
const REQUIRED_PRECISION = 0.01;

describe("tolérances", () => {
  it("restent au moins aussi fines que la précision exigée", () => {
    expect(DEFAULT_FLATTEN_TOLERANCE).toBeLessThanOrEqual(REQUIRED_PRECISION);
    expect(DEFAULT_PRECISION).toBeLessThan(REQUIRED_PRECISION);
    expect(DEFAULT_MIN_SEGMENT_LENGTH).toBeLessThanOrEqual(REQUIRED_PRECISION);
    expect(DEFAULT_ARC_TOLERANCE).toBeLessThan(REQUIRED_PRECISION);
  });

  it("lissent la saisie à main levée plus largement que la précision exigée", () => {
    expect(DEFAULT_FIT_TOLERANCE).toBeGreaterThan(REQUIRED_PRECISION);
  });

  it("gardent une épaisseur minimale fabricable et non nulle", () => {
    expect(DEFAULT_MIN_THICKNESS).toBeGreaterThan(REQUIRED_PRECISION);
    expect(DEFAULT_MIN_THICKNESS).toBeLessThan(0.1);
  });

  it("ordonnent EPSILON sous la précision de calcul", () => {
    expect(EPSILON).toBeLessThan(DEFAULT_PRECISION);
    expect(EPSILON).toBeGreaterThan(0);
  });

  it("gardent la précision d'EPSILON à la plus grande coordonnée", () => {
    expect(MAX_COORDINATE).toBe(1_000_000);
    expect(MAX_COORDINATE * Number.EPSILON).toBeLessThan(EPSILON);
  });
});
