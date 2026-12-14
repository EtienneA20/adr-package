import { describe, expect, it } from "vitest";

import { anchorRefKey } from "./anchor-ref";

describe("anchorRefKey", () => {
  it("donne la même clé à deux références égales", () => {
    expect(anchorRefKey({ partId: "p", anchorId: "a" })).toBe(
      anchorRefKey({ partId: "p", anchorId: "a" }),
    );
  });

  it("distingue des références que la concaténation confondrait", () => {
    expect(anchorRefKey({ partId: "p1", anchorId: "a" })).not.toBe(
      anchorRefKey({ partId: "p", anchorId: "1a" }),
    );
  });
});
