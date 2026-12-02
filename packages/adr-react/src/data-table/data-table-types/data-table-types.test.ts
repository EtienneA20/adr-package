import { defineListQuery } from "@etiennea20/adr-misc/contract";
import { describe, expectTypeOf, it } from "vitest";

import type { IDataTableDefinition, IDataTableProps, IDataTableQuery } from "./data-table-types";

const bookListQuery = defineListQuery({
  fields: { title: { type: "string", sort: true, filter: true } },
});

describe("types du DataTable", () => {
  it("acceptent la requête et le contrat d'une liste du contrat", () => {
    expectTypeOf(bookListQuery).toExtend<IDataTableDefinition>();
    expectTypeOf(bookListQuery.schema.parse({})).toExtend<IDataTableQuery>();
  });

  it("typent onQueryChange avec la requête de l'appelant", () => {
    type Query = ReturnType<typeof bookListQuery.schema.parse>;
    expectTypeOf<IDataTableProps<{ id: string }, Query>["onQueryChange"]>().toEqualTypeOf<
      ((query: Query) => void) | undefined
    >();
  });
});
