import { describe, expect, it } from "vitest";

import type { IPermissionsDefinition } from "../permission-rule";
import {
  allowsResource,
  applicableRules,
  PERMISSION_WILDCARDS,
  SUBJECT_REFERENCE_PREFIX,
} from "./evaluate-permissions";

const definition: IPermissionsDefinition = {
  roles: {
    admin: [{ action: "manage", resource: "all" }],
    librarian: [{ action: ["read", "update"], resource: ["book", "loan"] }],
    member: [
      { action: "read", resource: "book" },
      { action: ["read", "cancel"], resource: "loan", where: { memberId: "$subject.id" } },
      { action: "read", resource: "library", where: { id: "$subject.libraryIds", open: true } },
    ],
  },
};

const member = { id: "m-1", roles: ["member"], libraryIds: ["l-1", "l-2"] };

describe("applicableRules", () => {
  it("retient les règles des rôles du sujet, jokers compris", () => {
    expect(applicableRules(definition, { roles: ["admin"] }, "delete", "member")).toHaveLength(1);
    expect(applicableRules(definition, { roles: ["librarian"] }, "update", "loan")).toHaveLength(1);
    expect(applicableRules(definition, member, "cancel", "loan")).toHaveLength(1);
  });

  it("refuse par défaut : rôle inconnu, sujet sans rôles, action non citée", () => {
    expect(applicableRules(definition, { roles: ["ghost", "toString"] }, "read", "book")).toEqual(
      [],
    );
    expect(applicableRules(definition, { roles: "member" }, "read", "book")).toEqual([]);
    expect(applicableRules(definition, null, "read", "book")).toEqual([]);
    expect(applicableRules(definition, member, "delete", "book")).toEqual([]);
  });
});

describe("allowsResource", () => {
  const loanRules = applicableRules(definition, member, "cancel", "loan");
  const libraryRules = applicableRules(definition, member, "read", "library");

  it("vérifie les conditions avec les références au sujet", () => {
    expect(allowsResource(loanRules, member, { memberId: "m-1" })).toBe(true);
    expect(allowsResource(loanRules, member, { memberId: "m-2" })).toBe(false);
    expect(allowsResource(libraryRules, member, { id: "l-2", open: true })).toBe(true);
    expect(allowsResource(libraryRules, member, { id: "l-2", open: false })).toBe(false);
  });

  it("refuse en cas de doute : référence absente, champ manquant ou non scalaire", () => {
    expect(allowsResource(loanRules, { roles: ["member"] }, { memberId: "m-1" })).toBe(false);
    expect(allowsResource(loanRules, member, {})).toBe(false);
    expect(allowsResource(loanRules, member, { memberId: { id: "m-1" } })).toBe(false);
    expect(
      allowsResource(libraryRules, { ...member, libraryIds: [{}] }, { id: "l-1", open: true }),
    ).toBe(false);
  });

  it("accepte une liste fixe mêlant valeurs et références, et une règle sans condition", () => {
    const rules = [
      {
        action: "read",
        resource: "loan",
        where: { status: ["active", "$subject.extra", "$subject.absent"] },
      },
    ];
    expect(allowsResource(rules, { extra: "late" }, { status: "late" })).toBe(true);
    expect(allowsResource([{ action: "read", resource: "book" }], member, {})).toBe(true);
    expect(allowsResource([], member, {})).toBe(false);
  });
});

describe("constantes", () => {
  it("exposent le préfixe des références et les jokers", () => {
    expect(SUBJECT_REFERENCE_PREFIX).toBe("$subject.");
    expect(PERMISSION_WILDCARDS).toEqual({ action: "manage", resource: "all" });
  });
});
