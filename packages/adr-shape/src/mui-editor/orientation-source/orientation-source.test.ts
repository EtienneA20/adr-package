import { describe, expect, it, vi } from "vitest";

import { createOrientationSource } from "./orientation-source";

describe("createOrientationSource", () => {
  it("prévient ses abonnés jusqu'à leur départ", () => {
    const source = createOrientationSource();
    expect(source.get()).toEqual({ azimuth: 45, elevation: 30 });
    const listener = vi.fn();
    const stop = source.subscribe(listener);
    source.set({ azimuth: 0, elevation: 90 });
    expect(source.get()).toEqual({ azimuth: 0, elevation: 90 });
    stop();
    source.set({ azimuth: 10, elevation: 0 });
    expect(listener).toHaveBeenCalledOnce();
  });
});
