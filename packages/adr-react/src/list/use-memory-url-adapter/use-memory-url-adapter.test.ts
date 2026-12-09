import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMemoryUrlAdapter } from "./use-memory-url-adapter";

describe("useMemoryUrlAdapter", () => {
  it("part des paramètres fournis, ou d'aucun paramètre", () => {
    expect(renderHook(() => useMemoryUrlAdapter()).result.current.params).toEqual({});
    const { result } = renderHook(() => useMemoryUrlAdapter({ page: "2" }));
    expect(result.current.params).toEqual({ page: "2" });
  });

  it("remplace les paramètres à chaque navigation, avec ou sans replace", () => {
    const { result } = renderHook(() => useMemoryUrlAdapter({ page: "2", q: "dune" }));
    act(() => {
      result.current.navigate({ q: "zola" }, { replace: false });
    });
    expect(result.current.params).toEqual({ q: "zola" });
    act(() => {
      result.current.navigate({ page: "3" }, { replace: true });
    });
    expect(result.current.params).toEqual({ page: "3" });
  });

  it("garde la même référence tant que les paramètres ne changent pas", () => {
    const { result, rerender } = renderHook(() => useMemoryUrlAdapter({ page: "2" }));
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
    act(() => {
      first.navigate({ page: "3" }, { replace: false });
    });
    expect(result.current).not.toBe(first);
    expect(result.current.navigate).toBe(first.navigate);
  });
});
