import { describe, expect, expectTypeOf, it } from "vitest";

import { EShortcutAction } from "./shortcut-action";

describe("EShortcutAction", () => {
  it("nomme chaque action par une valeur stable et distincte", () => {
    const values = Object.values(EShortcutAction);
    expect(new Set(values).size).toBe(values.length);
    expect(EShortcutAction.UNDO).toBe("undo");
    expectTypeOf<EShortcutAction>().toEqualTypeOf<(typeof values)[number]>();
  });
});
