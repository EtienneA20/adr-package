import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useDisclosure } from "./use-disclosure";

describe("useDisclosure", () => {
  it("est fermé par défaut, s'ouvre, se ferme et s'inverse", () => {
    const { result } = renderHook(() => useDisclosure());
    expect(result.current.isOpen).toBe(false);
    act(() => {
      result.current.open();
    });
    expect(result.current.isOpen).toBe(true);
    act(() => {
      result.current.toggle();
    });
    expect(result.current.isOpen).toBe(false);
    act(() => {
      result.current.setOpen(true);
    });
    act(() => {
      result.current.close();
    });
    expect(result.current.isOpen).toBe(false);
  });

  it("accepte un état initial ouvert et garde des fonctions stables", () => {
    const { result, rerender } = renderHook(() => useDisclosure(true));
    const { open, close } = result.current;
    expect(result.current.isOpen).toBe(true);
    rerender();
    expect(result.current.open).toBe(open);
    expect(result.current.close).toBe(close);
  });
});
