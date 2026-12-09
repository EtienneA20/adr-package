import { sql } from "drizzle-orm";
import { integer, sqliteTable } from "drizzle-orm/sqlite-core";
import { describe, expectTypeOf, it } from "vitest";

import type { IDrizzleCriteriaOptions } from "./drizzle-criteria-options";

describe("IDrizzleCriteriaOptions", () => {
  it("accepte des colonnes Drizzle et des expressions SQL", () => {
    const todos = sqliteTable("todos", { priority: integer("priority") });
    const options = {
      dialect: "sqlite",
      columns: { priority: todos.priority, double: sql`${todos.priority} * 2` },
    } satisfies IDrizzleCriteriaOptions;
    expectTypeOf(options).toExtend<IDrizzleCriteriaOptions>();
    expectTypeOf<{ dialect: "mysql"; columns: object }>().not.toExtend<IDrizzleCriteriaOptions>();
  });
});
