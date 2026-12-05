import type { FilterNode, IResolvedField } from "@etiennea20/adr-misc/contract";
import { describe, expect, it } from "vitest";

import { fromDrafts, type IConditionDraft, toDrafts } from "./filter-conditions";

const field = (name: string, type: IResolvedField["type"]): IResolvedField => ({
  name,
  type,
  operators: ["eq"],
  sortable: false,
  selectable: false,
  searchable: false,
});
const fields = new Map([
  ["pages", field("pages", "number")],
  ["title", field("title", "string")],
  ["available", field("available", "boolean")],
]);
const draft = (patch: Partial<IConditionDraft>): IConditionDraft => ({
  id: 1,
  field: "title",
  op: "eq",
  value: "",
  value2: "",
  ...patch,
});

describe("toDrafts", () => {
  it("lit une condition seule, un and de conditions, et rien sans filtre", () => {
    expect(toDrafts(undefined)).toEqual([]);
    expect(toDrafts({ field: "pages", op: "between", value: [1, 9] })).toEqual([
      { id: 0, field: "pages", op: "between", value: "1", value2: "9" },
    ]);
    expect(
      toDrafts({
        and: [
          { field: "pages", op: "in", value: [1, 2] },
          { field: "available", op: "eq", value: true },
        ],
      }),
    ).toEqual([
      { id: 0, field: "pages", op: "in", value: "1, 2", value2: "" },
      { id: 1, field: "available", op: "eq", value: "true", value2: "" },
    ]);
  });

  it("renvoie null pour un filtre avancé", () => {
    const advanced: FilterNode[] = [
      { or: [{ field: "pages", op: "eq", value: 1 }] },
      { not: { field: "pages", op: "eq", value: 1 } },
      { and: [{ or: [] }] },
    ];
    for (const filter of advanced) expect(toDrafts(filter)).toBeNull();
  });
});

describe("fromDrafts", () => {
  it("convertit les valeurs selon le type et l'opérateur", () => {
    expect(fromDrafts([draft({ field: "pages", value: "1 200,5" })], fields)).toEqual({
      field: "pages",
      op: "eq",
      value: 1200.5,
    });
    expect(
      fromDrafts(
        [
          draft({ field: "pages", op: "between", value: "1", value2: "9" }),
          draft({ field: "pages", op: "in", value: "1, x, 3" }),
          draft({ field: "available", value: "false" }),
          draft({ field: "title", op: "isNull", value: "false" }),
        ],
        fields,
      ),
    ).toEqual({
      and: [
        { field: "pages", op: "between", value: [1, 9] },
        { field: "pages", op: "in", value: [1, 3] },
        { field: "available", op: "eq", value: false },
        { field: "title", op: "isNull", value: false },
      ],
    });
  });

  it("ignore les lignes incomplètes ou sur un champ inconnu", () => {
    expect(
      fromDrafts(
        [
          draft({ value: "  " }),
          draft({ field: "pages", op: "between", value: "1" }),
          draft({ field: "pages", op: "nin", value: "a, b" }),
          draft({ field: "inconnu", value: "x" }),
        ],
        fields,
      ),
    ).toBeUndefined();
  });
});
