import { EColorMode } from "@etiennea20/adr-misc";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EColorModeStorage } from "../color-mode-storage";
import { useColorMode } from "./use-color-mode";

describe("useColorMode", () => {
  afterEach(() => {
    delete document.documentElement.dataset.theme;
    document.cookie = "theme=; Max-Age=0; Path=/";
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("lit le mode sur <html data-theme>, clair par défaut", () => {
    expect(renderHook(() => useColorMode()).result.current.mode).toBe(EColorMode.LIGHT);
    document.documentElement.dataset.theme = "dark";
    expect(renderHook(() => useColorMode()).result.current.mode).toBe(EColorMode.DARK);
  });

  it("bascule le mode, le pose sur <html> et le mémorise dans un cookie", () => {
    const { result } = renderHook(() => useColorMode());
    act(() => {
      result.current.toggle();
    });
    expect(result.current.mode).toBe(EColorMode.DARK);
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.cookie).toContain("theme=dark");
    act(() => {
      result.current.toggle();
    });
    expect(result.current.mode).toBe(EColorMode.LIGHT);
  });

  it("mémorise le mode dans localStorage sur demande", () => {
    const { result } = renderHook(() => useColorMode({ storage: EColorModeStorage.LOCAL_STORAGE }));
    act(() => {
      result.current.setMode(EColorMode.DARK);
    });
    expect(localStorage.getItem("theme")).toBe("dark");
    expect(document.cookie).not.toContain("theme=dark");
  });

  it("applique le mode même si localStorage est indisponible", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("QuotaExceededError");
    });
    const { result } = renderHook(() => useColorMode({ storage: EColorModeStorage.LOCAL_STORAGE }));
    act(() => {
      result.current.setMode(EColorMode.DARK);
    });
    expect(result.current.mode).toBe(EColorMode.DARK);
  });

  it("reste synchronisé avec les autres bascules et les changements faits hors de React", async () => {
    const first = renderHook(() => useColorMode());
    const second = renderHook(() => useColorMode());
    act(() => {
      first.result.current.toggle();
    });
    expect(second.result.current.mode).toBe(EColorMode.DARK);
    document.documentElement.dataset.theme = "light";
    await waitFor(() => {
      expect(first.result.current.mode).toBe(EColorMode.LIGHT);
    });
  });

  it("utilise initialMode au rendu serveur", () => {
    function Probe(): ReactElement {
      return <span>{useColorMode({ initialMode: EColorMode.DARK }).mode}</span>;
    }
    expect(renderToString(<Probe />)).toContain("dark");
  });
});
