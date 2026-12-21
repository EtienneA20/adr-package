import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { utf8Length } from "./utf8-length";

describe("utf8Length", () => {
  it("compte un, deux, trois ou quatre octets par caractère", () => {
    expect(utf8Length("")).toBe(0);
    expect(utf8Length("abc")).toBe(3);
    expect(utf8Length("é")).toBe(2);
    expect(utf8Length("€")).toBe(3);
    expect(utf8Length("😀")).toBe(4);
  });

  it("donne la même taille que TextEncoder", () => {
    const text = "Pièce n° 3 : 25 € 😀";
    expect(utf8Length(text)).toBe(new TextEncoder().encode(text).length);
  });

  it("compte 3 octets pour une demi-paire de substitution isolée, comme U+FFFD", () => {
    const high = String.fromCharCode(0xd8_3d);
    const low = String.fromCharCode(0xde_00);
    expect(utf8Length(high)).toBe(3);
    expect(utf8Length(`${high}x`)).toBe(4);
    expect(utf8Length(`x${low}`)).toBe(4);
    expect(utf8Length(low + high)).toBe(6);
  });

  it("donne la taille de TextEncoder pour toute suite d'unités UTF-16", async () => {
    await fc.assert(
      fc.property(fc.array(fc.integer({ min: 0, max: 0xff_ff }), { maxLength: 40 }), (units) => {
        const text = String.fromCharCode(...units);
        expect(utf8Length(text)).toBe(new TextEncoder().encode(text).length);
      }),
    );
  });
});
