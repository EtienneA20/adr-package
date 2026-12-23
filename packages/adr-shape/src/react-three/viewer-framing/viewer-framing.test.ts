import { Box3, OrthographicCamera, PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";

import { EViewPreset } from "../../view-options";
import { presetCamera } from "./viewer-framing";

/** Plaque de 200 × 10 × 100 mm, en mètres. */
const BOUNDS = new Box3(new Vector3(0, 0, 0), new Vector3(0.2, 0.01, 0.1));

describe("presetCamera", () => {
  it("place une copie sur la vue, sans toucher à la caméra de l'écran", () => {
    const camera = new PerspectiveCamera(35, 2, 0.01, 100);
    camera.position.set(5, 5, 5);
    const copy = presetCamera(camera, BOUNDS, EViewPreset.TOP, { width: 320, height: 160 });
    expect(camera.position.toArray()).toEqual([5, 5, 5]);
    expect(copy).toBeInstanceOf(PerspectiveCamera);
    const center = BOUNDS.getCenter(new Vector3());
    expect(copy.position.clone().sub(center).normalize().y).toBeCloseTo(1, 6);
    for (const corner of [BOUNDS.min, BOUNDS.max]) {
      const { x, y } = corner.clone().project(copy);
      expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
    }
  });

  it("règle le zoom d'une caméra orthographique sur son propre cadre", () => {
    const camera = new OrthographicCamera(-200, 200, 100, -100);
    const copy = presetCamera(camera, BOUNDS, EViewPreset.FRONT, { width: 10, height: 10 });
    // Largeur de 0,2 m dans 400 unités, marge de 15 % comprise.
    expect(copy).toHaveProperty("zoom", expect.closeTo(400 / 0.2 / 1.15, 3));
    expect(camera.zoom).toBe(1);
  });
});
