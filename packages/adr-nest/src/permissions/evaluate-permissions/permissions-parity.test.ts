// Parité avec l'évaluateur partagé d'`@etiennea20/adr-misc/permissions`, utilisé par le front
// (adr-react) pour masquer les actions interdites : pour les mêmes règles, le même sujet et la
// même ressource, le front et le back doivent donner la même réponse. Modifier les deux ensemble.
import * as shared from "@etiennea20/adr-misc/permissions";
import { describe, expect, it } from "vitest";

import type { IPermissionsDefinition } from "../permission-rule";
import { allowsResource, applicableRules } from "./evaluate-permissions";

const definition: IPermissionsDefinition = {
  roles: {
    admin: [{ action: "manage", resource: "all" }],
    librarian: [
      { action: ["read", "update"], resource: ["book", "loan"] },
      { action: "manage", resource: "member", where: { libraryId: "$subject.libraryId" } },
    ],
    member: [
      { action: "read", resource: "book" },
      { action: ["read", "cancel"], resource: "loan", where: { memberId: "$subject.id" } },
      { action: "read", resource: "library", where: { id: "$subject.libraryIds", open: true } },
      {
        action: "read",
        resource: "event",
        where: { audience: ["all", "$subject.segment", "$subject.absent"] },
      },
      { action: "read", resource: "review", where: { "author.id": "$subject.id", stars: 5 } },
    ],
  },
};

const subjects: unknown[] = [
  { id: "m-1", roles: ["member"], libraryIds: ["l-1"], segment: "youth" },
  { id: "m-2", roles: ["member", "ghost"] },
  { id: "b-1", roles: ["librarian"], libraryId: "l-1" },
  { roles: ["admin"] },
  { roles: ["toString", "__proto__"] },
  { roles: "member" },
  { id: "m-3" },
  null,
  undefined,
];

const requests: [string, string][] = [
  ["read", "book"],
  ["delete", "book"],
  ["cancel", "loan"],
  ["update", "loan"],
  ["read", "library"],
  ["read", "event"],
  ["read", "review"],
  ["archive", "member"],
];

const targets: object[] = [
  {},
  { memberId: "m-1" },
  { memberId: "m-2" },
  { memberId: { id: "m-1" } },
  { id: "l-1", open: true },
  { id: "l-1", open: false },
  { audience: "youth" },
  { audience: "all" },
  { author: { id: "m-1" }, stars: 5 },
  { author: { id: "m-1" }, stars: "5" },
  { libraryId: "l-1" },
  { libraryId: "l-2" },
];

describe("parité avec @etiennea20/adr-misc/permissions", () => {
  it("donne les mêmes règles applicables et les mêmes décisions pour chaque cas", () => {
    let checked = 0;
    for (const subject of subjects) {
      for (const [action, resource] of requests) {
        const nestRules = applicableRules(definition, subject, action, resource);
        const sharedRules = shared.applicableRules(definition, subject, action, resource);
        expect(sharedRules).toEqual(nestRules);
        for (const target of targets) {
          expect(shared.allowsResource(sharedRules, subject, target)).toBe(
            allowsResource(nestRules, subject, target),
          );
          checked += 1;
        }
      }
    }
    expect(checked).toBe(subjects.length * requests.length * targets.length);
  });

  it("partage les mêmes jokers et le même préfixe de référence", () => {
    expect(shared.PERMISSION_WILDCARDS).toEqual({ action: "manage", resource: "all" });
    expect(shared.SUBJECT_REFERENCE_PREFIX).toBe("$subject.");
  });
});
