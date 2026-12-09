import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { PgDialect, pgTable, text as pgText } from "drizzle-orm/pg-core";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { describe, expect, it } from "vitest";

import { applyCriteriaInMemory, type ICriteriaOrder, ListQueryConfigError } from "../../criteria";
import type { IDrizzleCriteriaOptions } from "../drizzle-criteria-options";
import { toDrizzleOrderBy } from "./to-drizzle-order-by";

const tasks = sqliteTable("tasks", {
  id: integer("id").primaryKey(),
  priority: integer("priority").notNull(),
  dueDate: text("due_date"),
});
const rows = [
  { id: 1, priority: 2, dueDate: "2026-01-10" },
  { id: 2, priority: 1, dueDate: null },
  { id: 3, priority: 2, dueDate: "2026-01-05" },
  { id: 4, priority: 1, dueDate: "2026-01-20" },
];
const db = drizzle(":memory:");
db.run(sql`create table tasks (id integer primary key, priority integer not null, due_date text)`);
db.insert(tasks).values(rows).run();

const options: IDrizzleCriteriaOptions = {
  dialect: "sqlite",
  columns: { priority: tasks.priority, dueDate: tasks.dueDate },
};

/**
 * Ordre des identifiants en SQLite et en mémoire.
 *
 * @param orderBy - Tri des critères.
 * @returns Les deux ordres.
 */
function orders(orderBy: readonly ICriteriaOrder[]): [number[], number[]] {
  const sqlite = db
    .select({ id: tasks.id })
    .from(tasks)
    .orderBy(...toDrizzleOrderBy(orderBy, options))
    .all()
    .map((row) => row.id);
  const criteria = { orderBy, skip: 0, take: 10, page: 1, pageSize: 10, withTotal: false };
  return [sqlite, applyCriteriaInMemory(rows, criteria).items.map((row) => row.id)];
}

describe("toDrizzleOrderBy", () => {
  it("trie comme en mémoire, valeurs NULL en dernier en ordre croissant", () => {
    const [sqlite, memory] = orders([{ path: "dueDate", direction: "asc" }]);
    expect(sqlite).toEqual([3, 1, 4, 2]);
    expect(memory).toEqual(sqlite);
  });

  it("place les valeurs NULL en premier en ordre décroissant, comme en mémoire", () => {
    const [sqlite, memory] = orders([{ path: "dueDate", direction: "desc" }]);
    expect(sqlite).toEqual([2, 4, 1, 3]);
    expect(memory).toEqual(sqlite);
  });

  it("applique les tris par ordre de priorité", () => {
    const [sqlite, memory] = orders([
      { path: "priority", direction: "desc" },
      { path: "dueDate", direction: "asc" },
    ]);
    expect(sqlite).toEqual([3, 1, 4, 2]);
    expect(memory).toEqual(sqlite);
  });

  it("renvoie un tableau vide sans tri", () => {
    expect(toDrizzleOrderBy([], options)).toEqual([]);
  });

  it("produit NULLS LAST / NULLS FIRST en PostgreSQL", () => {
    const books = pgTable("books", { title: pgText("title") });
    const [clause] = toDrizzleOrderBy([{ path: "title", direction: "desc" }], {
      dialect: "postgresql",
      columns: { title: books.title },
    });
    expect(clause && new PgDialect().sqlToQuery(clause).sql).toBe(
      `"books"."title" desc nulls first`,
    );
  });

  it("lève ListQueryConfigError pour un chemin sans colonne", () => {
    expect(() => toDrizzleOrderBy([{ path: "titre", direction: "asc" }], options)).toThrow(
      ListQueryConfigError,
    );
  });
});
