import { Box3, Vector3 } from "three";
import { describe, expect, it } from "vitest";

import { cameraLimits } from "./camera-limits";

/** Objet long et plat, comme une lame : 2 × 0,02 × 0,2, centré. */
const LONG = new Box3(new Vector3(-1, -0.01, -0.1), new Vector3(1, 0.01, 0.1));
const ORIGIN = new Vector3();

describe("cameraLimits", () => {
  it("garde tout l'objet entre les plans de coupe, de près comme de loin", () => {
    for (const distance of [0.05, 0.5, 4, 20]) {
      const position = new Vector3(0, distance, 0);
      const { near, far } = cameraLimits(LONG, position, ORIGIN);
      expect(near).toBeGreaterThan(0);
      expect(near).toBeLessThan(LONG.distanceToPoint(position));
      expect(far).toBeGreaterThan(position.distanceTo(new Vector3(1, -0.01, 0.1)));
    }
  });

  it("laisse approcher une face large, mais reste devant l'extrémité tournée vers la caméra", () => {
    const above = cameraLimits(LONG, new Vector3(0, 3, 0), ORIGIN).minDistance;
    const ahead = cameraLimits(LONG, new Vector3(3, 0, 0), ORIGIN).minDistance;
    expect(above).toBeLessThan(0.1);
    expect(ahead).toBeGreaterThan(1);
    expect(ahead).toBeLessThan(1.1);
  });

  it("ne retient que la marge si la vue ne traverse pas l'objet", () => {
    const target = new Vector3(0, 5, 0);
    const away = cameraLimits(LONG, new Vector3(0, 9, 0), target).minDistance;
    const aside = cameraLimits(LONG, new Vector3(4, 5, 0), target).minDistance;
    const skew = cameraLimits(LONG, new Vector3(4, 4, 4), target).minDistance;
    expect(away).toBeCloseTo(aside, 9);
    expect(skew).toBeCloseTo(aside, 9);
    expect(aside).toBeLessThan(0.1);
  });

  it("borne le recul et accepte une scène réduite à un point", () => {
    expect(cameraLimits(LONG, new Vector3(0, 3, 0), ORIGIN).maxDistance).toBeGreaterThan(5);
    const point = new Box3(new Vector3(1, 1, 1), new Vector3(1, 1, 1));
    const limits = cameraLimits(point, new Vector3(1, 1, 2), new Vector3(1, 1, 1));
    expect(limits.near).toBeGreaterThan(0);
    expect(limits.minDistance).toBeLessThan(limits.maxDistance);
  });
});
