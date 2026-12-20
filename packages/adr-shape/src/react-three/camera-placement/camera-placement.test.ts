import { Box3, PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";

import { EViewPreset } from "../../view-options";
import { cameraPlacement, orthographicZoom, viewDirection } from "./camera-placement";

const BOX = new Box3(new Vector3(-1, 0, -2), new Vector3(1, 2, 2));

/**
 * Coins d'une boîte.
 *
 * @param box - Boîte.
 * @returns Les huit coins.
 */
function corners({ min, max }: Box3): Vector3[] {
  return [min.x, max.x].flatMap((x) =>
    [min.y, max.y].flatMap((y) => [min.z, max.z].map((z) => new Vector3(x, y, z))),
  );
}

describe("cameraPlacement", () => {
  it("vise le centre depuis la direction de chaque vue", () => {
    const front = cameraPlacement(BOX, viewDirection(EViewPreset.FRONT), 35, 1);
    expect(front.target.toArray()).toEqual([0, 1, 0]);
    const offset = front.position.clone().sub(front.target);
    expect(offset.x).toBe(0);
    expect(offset.y).toBe(0);
    expect(offset.z).toBeGreaterThan(0);
    expect(cameraPlacement(BOX, viewDirection(EViewPreset.SIDE), 35, 1).position.x).toBeGreaterThan(
      0,
    );
    const top = cameraPlacement(BOX, viewDirection(EViewPreset.TOP), 35, 1)
      .position.clone()
      .sub(front.target);
    expect(top.y / top.length()).toBeCloseTo(1, 6);
    const quarter = cameraPlacement(BOX, viewDirection(EViewPreset.THREE_QUARTER), 35, 1).position;
    expect(quarter.x).toBeGreaterThan(0);
    expect(quarter.z).toBeGreaterThan(0);
  });

  it("cadre au plus juste : tous les coins dans l'image, l'un d'eux à la marge sauf recul", () => {
    for (const view of Object.values(EViewPreset)) {
      for (const aspect of [0.5, 1, 2]) {
        const direction = viewDirection(view);
        const { position, target } = cameraPlacement(BOX, direction, 40, aspect);
        const camera = new PerspectiveCamera(40, aspect, 0.01, 1000);
        camera.position.copy(position);
        camera.lookAt(target);
        camera.updateMatrixWorld();
        const extents = corners(BOX).map((corner) => {
          const { x, y } = corner.project(camera);
          return Math.max(Math.abs(x), Math.abs(y));
        });
        const depth = Math.max(...corners(BOX).map((corner) => corner.sub(target).dot(direction)));
        const extent = Math.max(...extents);
        // Recul imposé par la profondeur : la boîte tient alors avec plus de marge.
        const pushedBack = position.distanceTo(target) <= 2 * depth + 1e-9;
        expect(pushedBack ? extent < 1 / 1.15 : Math.abs(extent - 1 / 1.15) < 1e-6).toBe(true);
      }
    }
  });

  it("recule devant un objet long vu par le bout, pour limiter la perspective", () => {
    const blade = new Box3(new Vector3(-130, 0, -15), new Vector3(130, 10, 15));
    const { position, target } = cameraPlacement(blade, viewDirection(EViewPreset.SIDE), 35, 1.6);
    expect(position.distanceTo(target)).toBeCloseTo(2 * 130, 6);
  });

  it("cadre une boîte réduite à un point", () => {
    const point = new Box3(new Vector3(1, 1, 1), new Vector3(1, 1, 1));
    const placement = cameraPlacement(point, viewDirection(EViewPreset.FRONT), 35, 1);
    expect(placement.position.distanceTo(placement.target)).toBeGreaterThan(0);
    expect(Number.isFinite(placement.position.z)).toBe(true);
  });

  it("donne le zoom orthographique qui cadre la boîte, marge comprise", () => {
    const size = { width: 400, height: 300 };
    const front = orthographicZoom(BOX, viewDirection(EViewPreset.FRONT), size);
    // Boîte de 2 × 2 vue de face : la hauteur de l'image limite.
    expect(front).toBeCloseTo(300 / 2 / 1.15, 6);
    const side = orthographicZoom(BOX, viewDirection(EViewPreset.SIDE), size);
    expect(side).toBeCloseTo(400 / 4 / 1.15, 6);
    const point = new Box3(new Vector3(1, 1, 1), new Vector3(1, 1, 1));
    expect(orthographicZoom(point, viewDirection(EViewPreset.TOP), size)).toBeLessThan(Infinity);
  });
});
