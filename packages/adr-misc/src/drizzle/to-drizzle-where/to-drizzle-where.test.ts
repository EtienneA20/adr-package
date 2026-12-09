import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { PgDialect, pgTable, text as pgText, timestamp } from "drizzle-orm/pg-core";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { describe, expect, it } from "vitest";

import { applyCriteriaInMemory, type CriteriaNode, ListQueryConfigError } from "../../criteria";
import type { IDrizzleCriteriaOptions } from "../drizzle-criteria-options";
import { toDrizzleWhere } from "./to-drizzle-where";

const projects = sqliteTable("projects", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
});
const todos = sqliteTable("todos", {
  id: integer("id").primaryKey(),
  title: text("title").notNull(),
  priority: integer("priority").notNull(),
  done: integer("done", { mode: "boolean" }).notNull(),
  dueDate: text("due_date"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  projectId: integer("project_id").references(() => projects.id),
});

interface ITodo {
  id: number;
  title: string;
  priority: number;
  done: boolean;
  dueDate: string | null;
  createdAt: Date;
  project: { name: string } | null;
}

const rows: ITodo[] = [
  {
    id: 1,
    title: "Acheter du pain",
    priority: 1,
    done: false,
    dueDate: "2026-01-10",
    createdAt: new Date("2026-01-01T08:00:00Z"),
    project: { name: "Maison" },
  },
  {
    id: 2,
    title: "Réviser 100% du cours",
    priority: 3,
    done: true,
    dueDate: "2026-01-15",
    createdAt: new Date("2026-01-02T08:00:00Z"),
    project: { name: "École" },
  },
  {
    id: 3,
    title: "PAIN au chocolat",
    priority: 2,
    done: false,
    dueDate: null,
    createdAt: new Date("2026-01-03T08:00:00Z"),
    project: null,
  },
  {
    id: 4,
    title: "Écrire le_rapport",
    priority: 2,
    done: true,
    dueDate: "2026-02-01",
    createdAt: new Date("2026-01-04T08:00:00Z"),
    project: { name: "Travail" },
  },
  {
    id: 5,
    title: "Appeler Léa*",
    priority: 1,
    done: false,
    dueDate: "2026-01-15",
    createdAt: new Date("2026-01-05T08:00:00Z"),
    project: { name: "Maison" },
  },
];

const db = drizzle(":memory:");
db.run(sql`create table projects (id integer primary key, name text not null)`);
db.run(
  sql`create table todos (id integer primary key, title text not null, priority integer not null, done integer not null, due_date text, created_at integer not null, project_id integer references projects(id))`,
);
const projectIds = new Map([
  ["Maison", 1],
  ["École", 2],
  ["Travail", 3],
]);
db.insert(projects)
  .values([...projectIds].map(([name, id]) => ({ id, name })))
  .run();
db.insert(todos)
  .values(
    rows.map(({ project, ...todo }) => ({
      ...todo,
      projectId: project ? projectIds.get(project.name) : null,
    })),
  )
  .run();

const sqlite: IDrizzleCriteriaOptions = {
  dialect: "sqlite",
  columns: {
    title: todos.title,
    priority: todos.priority,
    done: todos.done,
    dueDate: todos.dueDate,
    createdAt: todos.createdAt,
    "project.name": projects.name,
  },
};

/**
 * Identifiants trouvés par SQLite.
 *
 * @param where - Filtre des critères.
 * @returns Les identifiants, triés.
 */
function inSqlite(where: CriteriaNode): number[] {
  return db
    .select({ id: todos.id })
    .from(todos)
    .leftJoin(projects, eq(todos.projectId, projects.id))
    .where(toDrizzleWhere(where, sqlite))
    .all()
    .map((row) => row.id)
    .sort();
}

/**
 * Identifiants trouvés par le filtre en mémoire.
 *
 * @param where - Filtre des critères.
 * @returns Les identifiants, triés.
 */
function inMemory(where: CriteriaNode): number[] {
  const criteria = {
    where,
    orderBy: [],
    skip: 0,
    take: 100,
    page: 1,
    pageSize: 100,
    withTotal: false,
  };
  return applyCriteriaInMemory(rows, criteria)
    .items.map((row) => row.id)
    .sort();
}

const textOp = (op: "contains" | "startsWith" | "endsWith", value: string, caseSensitive = false) =>
  ({ path: "title", op, value, caseSensitive }) as const;

const cases: [string, CriteriaNode, number[]][] = [
  ["égalité", { path: "priority", op: "eq", value: 2, caseSensitive: false }, [3, 4]],
  ["différence", { path: "priority", op: "ne", value: 2, caseSensitive: false }, [1, 2, 5]],
  [
    "comparaisons",
    {
      and: [
        { path: "priority", op: "gt", value: 1, caseSensitive: false },
        { path: "priority", op: "lte", value: 2, caseSensitive: false },
      ],
    },
    [3, 4],
  ],
  ["booléen", { path: "done", op: "eq", value: true, caseSensitive: false }, [2, 4]],
  ["in", { path: "priority", op: "in", value: [1, 3], caseSensitive: false }, [1, 2, 5]],
  ["nin", { path: "priority", op: "nin", value: [1, 3], caseSensitive: false }, [3, 4]],
  ["contient, sans la casse", textOp("contains", "pain"), [1, 3]],
  ["contient, avec la casse", textOp("contains", "pain", true), [1]],
  ["commence par, sans la casse", textOp("startsWith", "pain"), [3]],
  ["commence par, avec la casse", textOp("startsWith", "PAIN", true), [3]],
  ["finit par", textOp("endsWith", "COURS"), [2]],
  ["finit par, avec la casse", textOp("endsWith", "cours", true), [2]],
  ["joker % de la saisie échappé", textOp("contains", "100%"), [2]],
  ["joker _ de la saisie échappé", textOp("contains", "e_r"), [4]],
  ["joker * de la saisie échappé (GLOB)", textOp("endsWith", "Léa*", true), [5]],
  [
    "date ISO en texte",
    { path: "dueDate", op: "gte", value: new Date("2026-01-15"), caseSensitive: false },
    [2, 4, 5],
  ],
  [
    "date entre deux bornes",
    {
      path: "dueDate",
      op: "between",
      value: [new Date("2026-01-01"), new Date("2026-01-15")],
      caseSensitive: false,
    },
    [1, 2, 5],
  ],
  [
    "date en liste",
    { path: "dueDate", op: "in", value: [new Date("2026-01-15")], caseSensitive: false },
    [2, 5],
  ],
  [
    "colonne timestamp",
    { path: "createdAt", op: "lt", value: new Date("2026-01-03T00:00:00Z"), caseSensitive: false },
    [1, 2],
  ],
  ["nul", { path: "dueDate", op: "isNull", value: true, caseSensitive: false }, [3]],
  ["non nul", { path: "dueDate", op: "isNull", value: false, caseSensitive: false }, [1, 2, 4, 5]],
  [
    "colonne de relation",
    { path: "project.name", op: "eq", value: "Maison", caseSensitive: false },
    [1, 5],
  ],
  [
    "groupe or",
    {
      or: [
        textOp("contains", "rapport"),
        { path: "priority", op: "eq", value: 3, caseSensitive: false },
      ],
    },
    [2, 4],
  ],
  ["groupe not", { not: { path: "done", op: "eq", value: true, caseSensitive: false } }, [1, 3, 5]],
  ["groupe and vide", { and: [] }, [1, 2, 3, 4, 5]],
  ["groupe or vide", { or: [] }, []],
  ["négation d'un groupe or vide", { not: { or: [] } }, [1, 2, 3, 4, 5]],
];

describe("toDrizzleWhere", () => {
  it.each(cases)("%s : même résultat en SQLite qu'en mémoire", (_name, where, expected) => {
    expect(inSqlite(where)).toEqual(expected);
    expect(inMemory(where)).toEqual(expected);
  });

  it("exclut NULL pour ne et nin, contrairement à l'évaluation en mémoire (logique SQL à trois valeurs)", () => {
    const where: CriteriaNode = {
      path: "dueDate",
      op: "ne",
      value: new Date("2026-01-15"),
      caseSensitive: false,
    };
    expect(inSqlite(where)).toEqual([1, 4]);
    expect(inMemory(where)).toEqual([1, 3, 4]);
  });

  it("renvoie undefined sans filtre (toutes les lignes)", () => {
    expect(toDrizzleWhere(undefined, sqlite)).toBeUndefined();
  });

  it("lève ListQueryConfigError pour un chemin sans colonne", () => {
    expect(() =>
      toDrizzleWhere({ path: "inconnu", op: "eq", value: 1, caseSensitive: false }, sqlite),
    ).toThrow(ListQueryConfigError);
    expect(() =>
      toDrizzleWhere({ path: "toString", op: "eq", value: 1, caseSensitive: false }, sqlite),
    ).toThrow("Aucune colonne Drizzle déclarée pour le chemin « toString »");
  });

  describe("PostgreSQL", () => {
    const books = pgTable("books", {
      title: pgText("title"),
      publishedAt: timestamp("published_at"),
    });
    const postgres: IDrizzleCriteriaOptions = {
      dialect: "postgresql",
      columns: {
        title: books.title,
        publishedAt: books.publishedAt,
        upper: sql`upper(${books.title})`,
      },
    };
    const toQuery = (where: CriteriaNode) => {
      const condition = toDrizzleWhere(where, postgres);
      if (!condition) throw new Error("condition attendue");
      return new PgDialect().sqlToQuery(condition);
    };

    it("utilise ILIKE sans la casse et LIKE avec, jokers échappés", () => {
      expect(
        toQuery({ path: "title", op: "contains", value: "50%_x", caseSensitive: false }),
      ).toMatchObject({
        sql: `"books"."title" ILIKE $1 ESCAPE '\\'`,
        params: ["%50\\%\\_x%"],
      });
      expect(
        toQuery({ path: "title", op: "startsWith", value: "Du", caseSensitive: true }),
      ).toMatchObject({
        sql: `"books"."title" LIKE $1 ESCAPE '\\'`,
        params: ["Du%"],
      });
    });

    it("laisse la colonne timestamp convertir la date, et passe une expression SQL en texte ISO", () => {
      const date = new Date("2026-03-01T10:30:00Z");
      expect(
        toQuery({ path: "publishedAt", op: "gte", value: date, caseSensitive: false }).params,
      ).toEqual([date.toISOString()]);
      expect(
        toQuery({ path: "upper", op: "eq", value: "DUNE", caseSensitive: false }),
      ).toMatchObject({
        sql: `upper("books"."title") = $1`,
        params: ["DUNE"],
      });
      expect(
        toQuery({ path: "upper", op: "lt", value: date, caseSensitive: false }).params,
      ).toEqual(["2026-03-01T10:30:00.000Z"]);
    });
  });
});
