import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { downloadCsv } from "./csv-export";

describe("downloadCsv", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    Reflect.deleteProperty(URL, "createObjectURL");
    Reflect.deleteProperty(URL, "revokeObjectURL");
  });

  it("télécharge les colonnes visibles avec dates ISO et objets en JSON", async () => {
    let blob: Blob | undefined;
    const revoke = vi.fn();
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: (value: Blob) => {
        blob = value;
        return "blob:csv";
      },
    });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revoke });
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);
    downloadCsv(
      "prets",
      [
        { field: "at", header: "Date" },
        { field: "meta", header: "Détails" },
        { field: "note", header: "Note" },
      ],
      [{ at: new Date("2026-01-31T10:00:00Z"), meta: { a: 1 }, note: null }],
    );
    expect(click).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(40_000);
    expect(revoke).toHaveBeenCalledWith("blob:csv");
    const csv = await blob!.text();
    expect(csv).toContain("2026-01-31T10:00:00.000Z");
    expect(csv).toContain('{""a"":1}');
  });
});
