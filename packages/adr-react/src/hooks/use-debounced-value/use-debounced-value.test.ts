import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useDebouncedValue } from "./use-debounced-value";

describe("useDebouncedValue", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("ne suit la valeur qu'après le délai sans changement", () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 200), {
      initialProps: { value: "d" },
    });
    rerender({ value: "du" });
    act(() => {
      vi.advanceTimersByTime(150);
    });
    rerender({ value: "dun" });
    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(result.current).toBe("d");
    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(result.current).toBe("dun");
  });

  it("utilise 300 ms par défaut", () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value), {
      initialProps: { value: 1 },
    });
    rerender({ value: 2 });
    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(result.current).toBe(1);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe(2);
  });
});
