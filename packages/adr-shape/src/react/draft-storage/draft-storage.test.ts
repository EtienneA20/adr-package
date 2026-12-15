import { afterEach, describe, expect, it, vi } from "vitest";

import { createLocalStorageDraft } from "./draft-storage";

describe("createLocalStorageDraft", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("lit, écrit et efface le brouillon sous sa clé", async () => {
    const storage = createLocalStorageDraft("brouillon");
    await expect(storage.load()).resolves.toBeUndefined();
    await storage.save("texte");
    expect(localStorage.getItem("brouillon")).toBe("texte");
    await expect(storage.load()).resolves.toBe("texte");
    await storage.clear();
    expect(localStorage.getItem("brouillon")).toBeNull();
  });

  it("ignore un stockage indisponible", async () => {
    const failure = () => {
      throw new Error("QuotaExceededError");
    };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(failure);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(failure);
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(failure);
    const storage = createLocalStorageDraft("brouillon");
    await expect(storage.load()).resolves.toBeUndefined();
    await expect(storage.save("texte")).resolves.toBeUndefined();
    await expect(storage.clear()).resolves.toBeUndefined();
  });
});
