import * as misc from "@etiennea20/adr-misc/criteria";
import { describe, expect, it } from "vitest";

import { PermissionsService } from "../../permissions";
import {
  andCriteria,
  applyCriteriaInMemory,
  type IListCriteria,
  ListQueryConfigError,
  toListCriteria,
  toPage,
} from "./criteria";

const base: IListCriteria = {
  orderBy: [],
  skip: 0,
  take: 21,
  page: 1,
  pageSize: 20,
  withTotal: true,
};

describe("critères réexportés depuis adr-misc", () => {
  it("sont les mêmes fonctions et la même classe que @etiennea20/adr-misc/criteria", () => {
    expect(toListCriteria).toBe(misc.toListCriteria);
    expect(toPage).toBe(misc.toPage);
    expect(applyCriteriaInMemory).toBe(misc.applyCriteriaInMemory);
    expect(andCriteria).toBe(misc.andCriteria);
    expect(ListQueryConfigError).toBe(misc.ListQueryConfigError);
    expect(new misc.ListQueryConfigError("x")).toBeInstanceOf(ListQueryConfigError);
  });

  it("acceptent le périmètre de PermissionsService (même arbre neutre)", () => {
    const permissions = new PermissionsService({
      permissions: {
        roles: {
          member: [{ action: "read", resource: "loan", where: { ownerId: "$subject.id" } }],
          librarian: [{ action: "manage", resource: "all" }],
        },
      },
    });
    const loans = [
      { id: "l-1", ownerId: "m-1" },
      { id: "l-2", ownerId: "m-2" },
    ];
    const scoped = (subject: { id: string; roles: string[] } | null): string[] =>
      applyCriteriaInMemory(
        loans,
        andCriteria(base, permissions.scope(subject, "read", "loan")),
      ).items.map((loan) => loan.id);

    expect(scoped({ id: "m-1", roles: ["member"] })).toEqual(["l-1"]);
    expect(scoped({ id: "b-1", roles: ["librarian"] })).toEqual(["l-1", "l-2"]);
    expect(scoped(null)).toEqual([]);
  });
});
