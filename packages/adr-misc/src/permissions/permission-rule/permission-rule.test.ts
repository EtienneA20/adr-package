import { describe, expectTypeOf, it } from "vitest";

import type {
  IPermissionRule,
  IPermissionsDefinition,
  IPermissionSubject,
  PermissionConditionValue,
} from "./permission-rule";

describe("types des règles de permission", () => {
  it("décrivent des règles sérialisables (aucune fonction)", () => {
    const definition = {
      roles: {
        member: [
          {
            action: ["read", "cancel"],
            resource: "loan",
            where: { memberId: "$subject.id", status: ["active", "late"] },
          },
        ],
      },
    } satisfies IPermissionsDefinition;
    expectTypeOf(definition).toExtend<IPermissionsDefinition>();
    expectTypeOf<IPermissionRule["where"]>().toEqualTypeOf<
      Readonly<Record<string, PermissionConditionValue>> | undefined
    >();
    expectTypeOf<IPermissionSubject>().toHaveProperty("roles").toEqualTypeOf<readonly string[]>();
    expectTypeOf(
      JSON.parse(JSON.stringify(definition)) as IPermissionsDefinition,
    ).toEqualTypeOf<IPermissionsDefinition>();
  });
});
