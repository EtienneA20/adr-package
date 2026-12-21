import {
  BackSide,
  Box3,
  Color,
  Mesh,
  OrthographicCamera,
  Scene,
  Vector3,
  type Camera,
  type Object3D,
  type ShaderMaterial,
  type WebGLRenderTarget,
} from "three";
import { describe, expect, it, vi } from "vitest";

import { ContactShadow } from "./contact-shadow";

/** Scène loin de l'origine : le cas où l'ombre de drei se décalait. */
const BOX = new Box3(new Vector3(0.1, 0.02, -0.3), new Vector3(0.5, 0.04, -0.2));

/** Rendu enregistré par le moteur factice. */
interface IRecordedRender {
  /** Objet rendu. */
  readonly object: Object3D;
  /** Caméra. */
  readonly camera: Camera;
  /** Cible. */
  readonly target: WebGLRenderTarget | null;
  /** Plan de l'ombre visible pendant le rendu. */
  readonly planeVisible: boolean;
  /** Pas du flou. */
  readonly offset: readonly number[] | undefined;
}

/**
 * Dessine l'ombre de la boîte avec un moteur factice.
 *
 * @returns L'ombre, la scène, les rendus et la cible finale.
 */
function draw() {
  const shadow = new ContactShadow(BOX);
  const scene = new Scene();
  scene.background = new Color("#ffffff");
  scene.add(shadow.plane);
  const renders: IRecordedRender[] = [];
  let target: WebGLRenderTarget | null = null;
  const render = vi.fn((object: Object3D, camera: Camera) => {
    const offset =
      object instanceof Mesh
        ? ((object.material as ShaderMaterial).uniforms.offset?.value as Vector3)
        : undefined;
    renders.push({
      object,
      camera,
      target,
      planeVisible: shadow.plane.visible,
      offset: offset?.toArray(),
    });
    if (object === scene) expect(scene.background).toBeNull();
  });
  shadow.render(
    {
      getRenderTarget: () => target,
      setRenderTarget: (next: WebGLRenderTarget | null) => {
        target = next;
      },
      render,
    },
    scene,
  );
  return { shadow, scene, renders, finalTarget: () => target };
}

describe("ContactShadow", () => {
  it("pose son plan sous la boîte, centré sur elle et visible du dessus seulement", () => {
    const { plane } = new ContactShadow(BOX);
    expect(plane.position.x).toBeCloseTo(0.3, 9);
    expect(plane.position.z).toBeCloseTo(-0.25, 9);
    expect(plane.position.y).toBeLessThan(0.02);
    expect(plane.position.y).toBeGreaterThan(0.019);
    expect(plane.material.side).toBe(BackSide);
    expect(plane.geometry.parameters.width).toBeCloseTo(0.8, 9);
  });

  it("projette chaque point de la scène à sa place sur le plan", () => {
    const { shadow, renders } = draw();
    const camera = renders[0]?.camera as OrthographicCamera;
    expect(camera).toBeInstanceOf(OrthographicCamera);
    shadow.plane.updateMatrixWorld();
    for (const [x, z] of [
      [0.1, -0.3],
      [0.5, -0.2],
      [0.42, -0.21],
    ] as const) {
      // Coordonnées de texture du point vues par la caméra, puis posées sur le plan.
      const image = new Vector3(x, 0.03, z).project(camera);
      const onPlane = new Vector3((image.x * 0.8) / 2, (image.y * 0.8) / 2, 0);
      const world = shadow.plane.localToWorld(onPlane);
      expect(world.x).toBeCloseTo(x, 9);
      expect(world.z).toBeCloseTo(z, 9);
      expect(Math.abs(image.z)).toBeLessThanOrEqual(1);
    }
  });

  it("rend la silhouette puis quatre passes de flou, et rétablit la scène", () => {
    const { shadow, scene, renders, finalTarget } = draw();
    expect(renders.map(({ object }) => object === scene)).toEqual([
      true,
      false,
      false,
      false,
      false,
    ]);
    expect(renders[0]?.planeVisible).toBe(false);
    expect(renders.slice(1).map(({ offset }) => offset)).toEqual([
      [2 / 256, 0],
      [0, 2 / 256],
      [0.8 / 256, 0],
      [0, 0.8 / 256],
    ]);
    expect(renders.at(-1)?.target?.texture).toBe(shadow.plane.material.map);
    expect(shadow.plane.visible).toBe(true);
    expect(scene.background).toEqual(new Color("#ffffff"));
    expect(scene.overrideMaterial).toBeNull();
    expect(finalTarget()).toBeNull();
  });

  it("assombrit la silhouette près du sol et libère ses ressources", () => {
    const { shadow, scene } = draw();
    const { plane } = shadow;
    const released = vi.fn();
    plane.geometry.addEventListener("dispose", released);
    plane.material.addEventListener("dispose", released);
    shadow.dispose();
    expect(released).toHaveBeenCalledTimes(2);
    expect(scene.children).toContain(plane);
  });
});
