import { act, renderHook } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useCopyToClipboard } from "./use-copy-to-clipboard";

describe("useCopyToClipboard", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("copie le texte puis revient à l'état idle après le délai", async () => {
    userEvent.setup();
    const { result } = renderHook(() => useCopyToClipboard(50));
    let copied = false;
    await act(async () => {
      copied = await result.current.copy("9782070360024");
    });
    expect(copied).toBe(true);
    expect(result.current.status).toBe("copied");
    await expect(navigator.clipboard.readText()).resolves.toBe("9782070360024");
    await vi.waitFor(() => {
      expect(result.current.status).toBe("idle");
    });
  });

  it("signale un presse-papiers indisponible sans lever d'erreur", async () => {
    userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("refusé"));
    const { result } = renderHook(() => useCopyToClipboard());
    let copied = true;
    await act(async () => {
      copied = await result.current.copy("x");
    });
    expect(copied).toBe(false);
    expect(result.current.status).toBe("failed");
  });
});
