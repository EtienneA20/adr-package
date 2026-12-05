import { describe, expect, it } from "vitest";

import type { IPermissionsDefinition } from "../permission-rule";
import { canPerform } from "./can-perform";

const definition: IPermissionsDefinition = {
  roles: {
    member: [
      { action: "create", resource: "loan" },
      { action: "cancel", resource: "loan", where: { memberId: "$subject.id" } },
    ],
  },
};
const me = { id: "m-1", roles: ["member"] };

describe("canPerform", () => {
  it("sans ressource : permis s'il existe une règle applicable", () => {
    expect(canPerform(definition, me, { action: "create", resource: "loan" })).toBe(true);
    expect(canPerform(definition, me, { action: "cancel", resource: "loan" })).toBe(true);
    expect(canPerform(definition, me, { action: "delete", resource: "loan" })).toBe(false);
  });

  it("avec une ressource : évalue les conditions", () => {
    expect(
      canPerform(definition, me, {
        action: "cancel",
        resource: "loan",
        target: { memberId: "m-1" },
      }),
    ).toBe(true);
    expect(
      canPerform(definition, me, {
        action: "cancel",
        resource: "loan",
        target: { memberId: "m-2" },
      }),
    ).toBe(false);
  });

  it("refuse un sujet absent", () => {
    expect(canPerform(definition, undefined, { action: "create", resource: "loan" })).toBe(false);
  });
});
