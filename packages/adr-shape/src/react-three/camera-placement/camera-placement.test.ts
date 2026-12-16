import { Box3, Vector3 } from "three";
import { describe, expect, it } from "vitest";

import { EViewPreset } from "../view-preset";
import { cameraPlacement } from "./camera-placement";

const BOX = new Box3(new Vector3(-1, 0, -2), new Vector3(1, 2, 2));
const RADIUS = Math.sqrt(1 + 1 + 4);

describe("cameraPlacement", () => {
  it("vise le centre depuis la direction de chaque vue", () => {
    const front = cameraPlacement(BOX, EViewPreset.FRONT, 35, 1);
    expect(front.target.toArray()).toEqual([0, 1, 0]);
    const offset = front.position.clone().sub(front.target);
    expect(offset.x).toBe(0);
    expect(offset.y).toBe(0);
    expect(offset.z).toBeGreaterThan(0);
    expect(cameraPlacement(BOX, EViewPreset.SIDE, 35, 1).position.x).toBeGreaterThan(0);
    const top = cameraPlacement(BOX, EViewPreset.TOP, 35, 1).position.clone().sub(front.target);
    expect(top.y / top.length()).toBeCloseTo(1, 6);
    const quarter = cameraPlacement(BOX, EViewPreset.THREE_QUARTER, 35, 1).position;
    expect(quarter.x).toBeGreaterThan(0);
    expect(quarter.z).toBeGreaterThan(0);
  });

  it("recule assez pour que la sphère englobante tienne dans le champ, et l'encadre", () => {
    const wide = cameraPlacement(BOX, EViewPreset.FRONT, 40, 2);
    const distance = wide.position.distanceTo(wide.target);
    expect(distance * Math.sin((20 * Math.PI) / 180)).toBeCloseTo(1.15 * RADIUS, 9);
    const narrow = cameraPlacement(BOX, EViewPreset.FRONT, 40, 0.5);
    expect(narrow.position.distanceTo(narrow.target)).toBeGreaterThan(distance);
    expect(wide.near).toBeLessThan(distance - RADIUS);
    expect(wide.far).toBeGreaterThan(distance + RADIUS);
  });

  it("cadre une boîte réduite à un point", () => {
    const point = new Box3(new Vector3(1, 1, 1), new Vector3(1, 1, 1));
    const placement = cameraPlacement(point, EViewPreset.FRONT, 35, 1);
    expect(placement.near).toBeGreaterThan(0);
    expect(Number.isFinite(placement.position.z)).toBe(true);
  });
});
