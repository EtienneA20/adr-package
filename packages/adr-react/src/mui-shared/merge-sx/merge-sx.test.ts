import { describe, expect, it } from "vitest";

import { mergeSx } from "./merge-sx";

describe("mergeSx", () => {
  it("met bout à bout objets, fonctions et tableaux en ignorant undefined", () => {
    const fn = (): object => ({ color: "red" });
    expect(mergeSx({ p: 1 }, undefined, [{ m: 2 }, fn])).toEqual([{ p: 1 }, { m: 2 }, fn]);
  });

  it("renvoie un tableau vide sans style", () => {
    expect(mergeSx()).toEqual([]);
  });
});
