import type { FilterNode } from "@etiennea20/adr-misc/contract";
import { describe, expect, it } from "vitest";

import type { IDataTableColumn } from "../data-table-types";
import { applyClientQuery, cellText, matchFilter } from "./client-rows";

interface IRow {
  id: number;
  title: string;
  pages: number | null;
  tags: string[];
}

const rows: IRow[] = [
  { id: 1, title: "Élan", pages: 100, tags: ["a"] },
  { id: 2, title: "Dune", pages: null, tags: [] },
  { id: 3, title: "abc 10", pages: 300, tags: ["b"] },
  { id: 4, title: "abc 9", pages: 200, tags: [] },
];
const columns: IDataTableColumn<IRow>[] = [
  { field: "title", header: "Titre" },
  { field: "pages", header: "Pages" },
  { field: "tags", header: "Étiquettes", value: (row) => row.tags.join(" ") },
];
const ids = (filter: FilterNode): number[] =>
  rows
    .filter((row) =>
      matchFilter(filter, (field) => (row as unknown as Record<string, unknown>)[field]),
    )
    .map((row) => row.id);

describe("cellText", () => {
  it.each([
    ["texte", "texte"],
    [12, "12"],
    [false, "false"],
    [null, ""],
    [undefined, ""],
    [{ a: 1 }, '{"a":1}'],
  ])("%j donne %j", (value, expected) => {
    expect(cellText(value)).toBe(expected);
  });
});

describe("matchFilter", () => {
  it.each([
    [{ field: "pages", op: "eq", value: 100 }, [1]],
    [{ field: "pages", op: "ne", value: 100 }, [2, 3, 4]],
    [{ field: "pages", op: "gt", value: 100 }, [3, 4]],
    [{ field: "pages", op: "gte", value: 200 }, [3, 4]],
    [{ field: "pages", op: "lt", value: 300 }, [1, 4]],
    [{ field: "pages", op: "lte", value: 100 }, [1]],
    [{ field: "pages", op: "between", value: [150, 300] }, [3, 4]],
    [{ field: "pages", op: "in", value: [100, 300] }, [1, 3]],
    [{ field: "pages", op: "nin", value: [100, 300] }, [2, 4]],
    [{ field: "title", op: "contains", value: "ELA" }, [1]],
    [{ field: "title", op: "startsWith", value: "abc" }, [3, 4]],
    [{ field: "title", op: "endsWith", value: "une" }, [2]],
    [{ field: "pages", op: "isNull", value: true }, [2]],
    [{ field: "pages", op: "isNull", value: false }, [1, 3, 4]],
    [{ field: "pages", op: "inconnu", value: 1 }, []],
  ] as [FilterNode, number[]][])("%j", (filter, expected) => {
    expect(ids(filter)).toEqual(expected);
  });

  it("combine les groupes and, or et not", () => {
    const filter: FilterNode = {
      or: [
        {
          and: [
            { field: "pages", op: "gte", value: 200 },
            { not: { field: "title", op: "contains", value: "10" } },
          ],
        },
        { field: "title", op: "eq", value: "Dune" },
      ],
    };
    expect(ids(filter)).toEqual([2, 4]);
  });
});

describe("applyClientQuery", () => {
  it("trie en français avec chiffres, valeurs absentes en dernier, sur plusieurs critères", () => {
    const byTitle = applyClientQuery(rows, columns, {
      sort: [{ field: "title", direction: "asc" }],
      page: 1,
      pageSize: 10,
    });
    expect(byTitle.pageRows.map((row) => row.id)).toEqual([4, 3, 2, 1]);
    const byPages = applyClientQuery(rows, columns, {
      sort: [{ field: "pages", direction: "desc" }],
      page: 1,
      pageSize: 10,
    });
    expect(byPages.pageRows.map((row) => row.id)).toEqual([2, 3, 4, 1]);
    const tie = applyClientQuery(
      [...rows, { id: 5, title: "Zola", pages: 100, tags: [] }],
      columns,
      {
        sort: [
          { field: "pages", direction: "asc" },
          { field: "title", direction: "desc" },
        ],
        page: 1,
        pageSize: 2,
      },
    );
    expect(tie.pageRows.map((row) => row.id)).toEqual([5, 1]);
    expect(tie.total).toBe(5);
  });

  it("cherche dans les valeurs des colonnes et filtre sur un champ sans colonne", () => {
    const search = applyClientQuery(rows, columns, { sort: [], page: 1, pageSize: 10, q: " B " });
    expect(search.pageRows.map((row) => row.id)).toEqual([3, 4]);
    const filtered = applyClientQuery(rows, columns, {
      sort: [],
      page: 1,
      pageSize: 10,
      filter: { field: "id", op: "gt", value: 2 },
    });
    expect(filtered.pageRows.map((row) => row.id)).toEqual([3, 4]);
  });
});
