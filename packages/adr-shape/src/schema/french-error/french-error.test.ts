import { describe, expect, it } from "vitest";
import { z } from "zod";

import { frenchError } from "./french-error";

describe("frenchError", () => {
  it("traduit les messages d'une analyse sans changer la configuration globale", () => {
    const local = z.string().safeParse(1, { error: frenchError });
    expect(local.error?.issues[0]?.message).toMatch(/attendu/i);
    const global = z.string().safeParse(1);
    expect(global.error?.issues[0]?.message).toMatch(/expected/i);
  });
});
