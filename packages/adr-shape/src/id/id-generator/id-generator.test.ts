import { describe, expect, it } from "vitest";

import { idGeneratorOf } from "./id-generator";

describe("idGeneratorOf", () => {
  it("utilise le générateur fourni", () => {
    expect(idGeneratorOf({ createId: () => "fixe" })()).toBe("fixe");
  });

  it("produit des UUID distincts par défaut", () => {
    const createId = idGeneratorOf({});
    const first = createId();
    expect(first).toMatch(/^[0-9a-f-]{36}$/);
    expect(createId()).not.toBe(first);
  });
});
