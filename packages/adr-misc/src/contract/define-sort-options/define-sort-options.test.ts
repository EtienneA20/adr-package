import { describe, expect, expectTypeOf, it } from "vitest";

import { defineListQuery } from "../list-query";
import { defineSortOptions } from "./define-sort-options";

const bookListQuery = defineListQuery({
  fields: {
    title: { type: "string", sort: true },
    createdAt: { type: "date", sort: true },
    isbn: { type: "string", filter: true },
  },
  limits: { maxSortFields: 2 },
});

const BOOK_SORTS = defineSortOptions(bookListQuery, {
  newest: { label: "Plus récents", sort: [{ field: "createdAt", direction: "desc" }] },
  title: {
    label: "Titre",
    sort: [
      { field: "title", direction: "asc" },
      { field: "createdAt", direction: "desc" },
    ],
  },
});

describe("defineSortOptions", () => {
  it("donne les clés et les options dans l'ordre de déclaration", () => {
    expect(BOOK_SORTS.keys).toEqual(["newest", "title"]);
    expect(BOOK_SORTS.options).toEqual([
      { value: "newest", label: "Plus récents" },
      { value: "title", label: "Titre" },
    ]);
    expect(BOOK_SORTS.labelOf("title")).toBe("Titre");
  });

  it("renvoie une copie des critères de tri d'une option", () => {
    const sort = BOOK_SORTS.sortOf("title");
    expect(sort).toEqual([
      { field: "title", direction: "asc" },
      { field: "createdAt", direction: "desc" },
    ]);
    expect(BOOK_SORTS.sortOf("title")).not.toBe(sort);
    expect(BOOK_SORTS.sortOf("title")[0]).not.toBe(sort[0]);
    expect(bookListQuery.schema.parse({ sort }).sort).toEqual(sort);
  });

  it("retrouve l'option qui applique exactement des critères donnés", () => {
    expect(BOOK_SORTS.keyOf([{ field: "createdAt", direction: "desc" }])).toBe("newest");
    expect(BOOK_SORTS.keyOf(BOOK_SORTS.sortOf("title"))).toBe("title");
    expect(BOOK_SORTS.keyOf([{ field: "createdAt", direction: "asc" }])).toBeUndefined();
    expect(BOOK_SORTS.keyOf([{ field: "title", direction: "asc" }])).toBeUndefined();
    expect(BOOK_SORTS.keyOf([])).toBeUndefined();
  });

  it("est figé", () => {
    expect(Object.isFrozen(BOOK_SORTS)).toBe(true);
    expect(Object.isFrozen(BOOK_SORTS.options)).toBe(true);
    expect(Object.isFrozen(BOOK_SORTS.options[0])).toBe(true);
  });

  it("type les clés et les champs triables", () => {
    expectTypeOf(BOOK_SORTS.keys).toEqualTypeOf<readonly ("newest" | "title")[]>();
    expectTypeOf(BOOK_SORTS.sortOf("newest")[0]?.field).toEqualTypeOf<
      "title" | "createdAt" | undefined
    >();
  });

  it("refuse une déclaration sans option", () => {
    expect(() => defineSortOptions(bookListQuery, {})).toThrow(
      new RangeError("Au moins une option de tri est attendue."),
    );
  });

  it("refuse une option sans critère, trop longue, répétée ou sur un champ non triable", () => {
    const message = "Option de tri « bad » invalide : de 1 à 2 champs triables distincts attendus.";
    const invalid = [
      [],
      [
        { field: "title", direction: "asc" },
        { field: "createdAt", direction: "asc" },
        { field: "title", direction: "desc" },
      ],
      [
        { field: "title", direction: "asc" },
        { field: "title", direction: "desc" },
      ],
      [{ field: "isbn", direction: "asc" }],
      [{ field: "unknown", direction: "asc" }],
    ];
    for (const sort of invalid) {
      expect(() =>
        defineSortOptions(bookListQuery, { bad: { label: "Mauvais", sort } } as never),
      ).toThrow(new RangeError(message));
    }
  });
});
