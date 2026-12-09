import { describe, expect, expectTypeOf, it } from "vitest";
import { z } from "zod";

import { optionalTrimmedString } from "./optional-trimmed-string";

describe("optionalTrimmedString", () => {
  it("retire les espaces de début et de fin", () => {
    expect(optionalTrimmedString().parse("  Dune  ")).toBe("Dune");
  });

  it("convertit un texte vide, fait d'espaces, null ou absent en null", () => {
    const schema = optionalTrimmedString();
    for (const value of ["", "   ", null, undefined]) {
      expect(schema.parse(value)).toBeNull();
    }
    const object = z.object({ summary: optionalTrimmedString() });
    expect(object.parse({})).toEqual({ summary: null });
  });

  it("vérifie la longueur après suppression des espaces", () => {
    const schema = optionalTrimmedString({ max: 4 });
    expect(schema.parse("  Dune  ")).toBe("Dune");
    const result = schema.safeParse("Fondation");
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("4 caractères au plus.");
  });

  it("accepte un message de longueur personnalisé", () => {
    const result = optionalTrimmedString({ max: 2, maxMessage: "Trop long." }).safeParse("abc");
    expect(result.error?.issues[0]?.message).toBe("Trop long.");
  });

  it("refuse une valeur qui n'est pas un texte", () => {
    expect(optionalTrimmedString().safeParse(42).success).toBe(false);
  });

  it("type l'entrée et la sortie", () => {
    type Schema = ReturnType<typeof optionalTrimmedString>;
    expectTypeOf<z.input<Schema>>().toEqualTypeOf<string | null | undefined>();
    expectTypeOf<z.output<Schema>>().toEqualTypeOf<string | null>();
  });
});
