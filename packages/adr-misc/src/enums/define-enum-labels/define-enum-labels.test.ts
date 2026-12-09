import { describe, expect, expectTypeOf, it } from "vitest";

import { EWeekDay } from "../week-day";
import { defineEnumLabels } from "./define-enum-labels";

const EBookStatus = { AVAILABLE: "available", LOANED: "loaned", LOST: "lost" } as const;
type EBookStatus = (typeof EBookStatus)[keyof typeof EBookStatus];

const BOOK_STATUS = defineEnumLabels(EBookStatus, {
  [EBookStatus.LOST]: "Perdu",
  [EBookStatus.AVAILABLE]: "Disponible",
  [EBookStatus.LOANED]: "Emprunté",
});

describe("defineEnumLabels", () => {
  it("donne le libellé de chaque valeur", () => {
    expect(BOOK_STATUS.labelOf(EBookStatus.LOANED)).toBe("Emprunté");
    expect(BOOK_STATUS.labels[EBookStatus.LOST]).toBe("Perdu");
  });

  it("produit les options dans l'ordre de déclaration de l'énumération", () => {
    expect(BOOK_STATUS.options).toEqual([
      { value: "available", label: "Disponible" },
      { value: "loaned", label: "Emprunté" },
      { value: "lost", label: "Perdu" },
    ]);
    expectTypeOf(BOOK_STATUS.options[0]!.value).toEqualTypeOf<EBookStatus>();
  });

  it("accepte une énumération numérique", () => {
    const days = defineEnumLabels(EWeekDay, {
      [EWeekDay.SUNDAY]: "Dim.",
      [EWeekDay.MONDAY]: "Lun.",
      [EWeekDay.TUESDAY]: "Mar.",
      [EWeekDay.WEDNESDAY]: "Mer.",
      [EWeekDay.THURSDAY]: "Jeu.",
      [EWeekDay.FRIDAY]: "Ven.",
      [EWeekDay.SATURDAY]: "Sam.",
    });
    expect(days.options[1]).toEqual({ value: 1, label: "Lun." });
    expect(days.labelOf(EWeekDay.SATURDAY)).toBe("Sam.");
  });

  it("exige un libellé pour chaque valeur et renvoie un objet figé", () => {
    // @ts-expect-error -- libellé de « lost » manquant.
    defineEnumLabels(EBookStatus, { available: "Disponible", loaned: "Emprunté" });
    expect(Object.isFrozen(BOOK_STATUS)).toBe(true);
    expect(Object.isFrozen(BOOK_STATUS.options)).toBe(true);
  });
});
