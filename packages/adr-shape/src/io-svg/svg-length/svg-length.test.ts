import { describe, expect, it } from "vitest";

import { parseSvgLength, physicalMillimeters, userLength } from "./svg-length";

describe("parseSvgLength", () => {
  it("lit un nombre et son unité, en minuscules", () => {
    expect(parseSvgLength(" 210MM ")).toEqual({ value: 210, unit: "mm" });
    expect(parseSvgLength("-1.5e1")).toEqual({ value: -15, unit: "" });
    expect(parseSvgLength("50%")).toEqual({ value: 50, unit: "%" });
  });

  it("renvoie undefined pour une valeur absente, mal formée ou infinie", () => {
    expect(parseSvgLength(undefined)).toBeUndefined();
    expect(parseSvgLength("auto")).toBeUndefined();
    expect(parseSvgLength("1e999")).toBeUndefined();
  });
});

describe("userLength", () => {
  it("garde les unités utilisateur et convertit les unités physiques au taux CSS", () => {
    expect(userLength("12")).toBe(12);
    expect(userLength("12px")).toBe(12);
    expect(userLength("1in")).toBeCloseTo(96, 12);
    expect(userLength("25.4mm")).toBeCloseTo(96, 12);
  });

  it("renvoie la valeur de repli pour une valeur absente ou relative", () => {
    expect(userLength(undefined)).toBe(0);
    expect(userLength("50%", 7)).toBe(7);
    expect(userLength("2em")).toBe(0);
  });
});

describe("physicalMillimeters", () => {
  it("convertit les unités physiques en millimètres", () => {
    expect(physicalMillimeters({ value: 2, unit: "cm" })).toBe(20);
    expect(physicalMillimeters({ value: 72, unit: "pt" })).toBeCloseTo(25.4, 12);
    expect(physicalMillimeters({ value: 4, unit: "q" })).toBe(1);
  });

  it("renvoie undefined sans unité physique", () => {
    expect(physicalMillimeters(undefined)).toBeUndefined();
    expect(physicalMillimeters({ value: 2, unit: "px" })).toBeUndefined();
    expect(physicalMillimeters({ value: 2, unit: "" })).toBeUndefined();
  });

  it("reste rapide sur une valeur hostile pleine d'espaces", () => {
    expect(parseSvgLength(`1${" ".repeat(1_000_000)}!`)).toBeUndefined();
  });
});
