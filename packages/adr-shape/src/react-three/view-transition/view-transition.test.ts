import { Vector3 } from "three";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EViewPreset } from "../../view-options";
import { viewDirection } from "../camera-placement";
import { animateView, viewOrientation } from "./view-transition";

/**
 * Simule la préférence de mouvement du système.
 *
 * @param reduced - Mouvements réduits demandés.
 */
function stubMotion(reduced: boolean): void {
  vi.stubGlobal("matchMedia", () => ({ matches: reduced }));
}

describe("viewOrientation", () => {
  it("mesure l'azimut depuis la face et la hauteur depuis l'horizon", () => {
    const orientation = (view: EViewPreset) => viewOrientation(viewDirection(view));
    expect(orientation(EViewPreset.FRONT)).toEqual({ azimuth: 0, elevation: 0 });
    expect(orientation(EViewPreset.SIDE).azimuth).toBeCloseTo(90, 6);
    expect(orientation(EViewPreset.LEFT).azimuth).toBeCloseTo(-90, 6);
    expect(Math.abs(orientation(EViewPreset.BACK).azimuth)).toBeCloseTo(180, 6);
    expect(orientation(EViewPreset.TOP).elevation).toBeCloseTo(90, 1);
    expect(orientation(EViewPreset.BOTTOM).elevation).toBeCloseTo(-90, 1);
  });
});

describe("animateView", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["performance", "requestAnimationFrame", "cancelAnimationFrame"] });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("tourne par le plus court chemin, l'horizon droit, et finit exactement sur la vue", () => {
    stubMotion(false);
    const apply = vi.fn<(direction: Vector3) => void>();
    const from = viewDirection(EViewPreset.LEFT);
    const to = viewDirection(EViewPreset.BACK);
    animateView(from, to, apply);
    expect(apply).not.toHaveBeenCalled();
    vi.advanceTimersByTime(400);
    const steps = apply.mock.calls.map(([direction]) => direction);
    expect(steps.length).toBeGreaterThan(5);
    for (const { x, y } of steps) {
      expect(y).toBeCloseTo(0, 9);
      // Par la gauche, jamais par la droite.
      expect(x).toBeLessThan(1e-9);
    }
    expect(steps.at(-1)).toBe(to);
    vi.advanceTimersByTime(400);
    expect(apply).toHaveBeenCalledTimes(steps.length);
  });

  it("s'interrompt à la demande", () => {
    stubMotion(false);
    const apply = vi.fn();
    const stop = animateView(
      viewDirection(EViewPreset.FRONT),
      viewDirection(EViewPreset.TOP),
      apply,
    );
    vi.advanceTimersByTime(100);
    const calls = apply.mock.calls.length;
    stop();
    vi.advanceTimersByTime(400);
    expect(apply).toHaveBeenCalledTimes(calls);
  });

  it("change d'un coup si les mouvements sont réduits, ou si la vue est déjà la bonne", () => {
    stubMotion(true);
    const apply = vi.fn();
    const to = viewDirection(EViewPreset.TOP);
    animateView(viewDirection(EViewPreset.FRONT), to, apply)();
    expect(apply.mock.calls).toEqual([[to]]);
    stubMotion(false);
    animateView(to.clone(), to, apply);
    expect(apply).toHaveBeenCalledTimes(2);
    vi.stubGlobal("matchMedia", undefined);
    animateView(new Vector3(0, 0, 1), to, apply);
    expect(apply).toHaveBeenCalledTimes(3);
  });
});
