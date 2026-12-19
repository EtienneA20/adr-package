import { describe, expect, it } from "vitest";

import { MAX_COORDINATE } from "../../units";
import { coordinateSchema, lengthSchema } from "./number-schemas";

describe("coordinateSchema", () => {
  it("accepte de -MAX_COORDINATE à MAX_COORDINATE", () => {
    for (const value of [-MAX_COORDINATE, 0, MAX_COORDINATE]) {
      expect(coordinateSchema.safeParse(value).success).toBe(true);
    }
    for (const value of [-MAX_COORDINATE - 1, MAX_COORDINATE + 1, Number.NaN, Infinity]) {
      expect(coordinateSchema.safeParse(value).success).toBe(false);
    }
  });
});

describe("lengthSchema", () => {
  it("exige une longueur strictement positive et bornée", () => {
    expect(lengthSchema.safeParse(0.1).success).toBe(true);
    expect(lengthSchema.safeParse(MAX_COORDINATE).success).toBe(true);
    for (const value of [0, -1, MAX_COORDINATE + 1]) {
      expect(lengthSchema.safeParse(value).success).toBe(false);
    }
  });
});
