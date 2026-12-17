import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { downloadBlob } from "./download-blob";

describe("downloadBlob", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    Reflect.deleteProperty(URL, "createObjectURL");
    Reflect.deleteProperty(URL, "revokeObjectURL");
  });

  it("clique un lien de téléchargement sur le fichier, sous le nom donné", () => {
    const blob = new Blob(["a;b"], { type: "text/csv" });
    const create = vi.fn(() => "blob:fichier");
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: create });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: vi.fn() });
    const links: HTMLAnchorElement[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      links.push(this);
    });

    downloadBlob(blob, "prets.csv");

    expect(create).toHaveBeenCalledWith(blob);
    expect(links).toHaveLength(1);
    expect(links[0]?.href).toBe("blob:fichier");
    expect(links[0]?.download).toBe("prets.csv");
    expect(links[0]?.rel).toBe("noopener");
  });

  it("libère l'URL temporaire après le délai, pas avant", () => {
    const revoke = vi.fn();
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: () => "blob:fichier",
    });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revoke });
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);

    downloadBlob(new Blob(["{}"]), "catalogue.json");

    expect(revoke).not.toHaveBeenCalled();
    vi.advanceTimersByTime(40_000);
    expect(revoke).toHaveBeenCalledWith("blob:fichier");
  });
});
