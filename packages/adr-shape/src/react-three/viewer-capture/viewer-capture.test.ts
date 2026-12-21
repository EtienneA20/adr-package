import { Camera, Color, OrthographicCamera, PerspectiveCamera, Scene, type Vector2 } from "three";
import { describe, expect, it, vi } from "vitest";

import { captureViewer } from "./viewer-capture";

/**
 * Moteur de rendu factice de 400 × 200 px, densité 2.
 *
 * @param blob - Image rendue par `toBlob`.
 * @returns Le moteur et son canevas.
 */
function renderer(blob: Blob | null) {
  const state = { width: 400, height: 200, ratio: 2 };
  const canvas = {
    toBlob: vi.fn((callback: (value: Blob | null) => void) => {
      callback(blob);
    }),
  };
  return {
    state,
    canvas,
    gl: {
      domElement: canvas as unknown as HTMLCanvasElement,
      getSize: (target: Vector2) => target.set(state.width, state.height),
      getPixelRatio: () => state.ratio,
      setPixelRatio: vi.fn((ratio: number) => {
        state.ratio = ratio;
      }),
      setSize: vi.fn((width: number, height: number) => {
        Object.assign(state, { width, height });
      }),
      render: vi.fn(),
    },
  };
}

describe("captureViewer", () => {
  it("rend à la taille et sur le fond demandés, puis rétablit l'état", async () => {
    const blob = new Blob(["png"], { type: "image/png" });
    const { state, canvas, gl } = renderer(blob);
    const scene = new Scene();
    const camera = new PerspectiveCamera(35, 2);
    let during: unknown;
    gl.render.mockImplementation(() => {
      during = { ...state, aspect: camera.aspect, background: scene.background };
    });
    await expect(
      captureViewer(gl, scene, camera, {
        width: 1200,
        height: 400,
        background: "#fff",
        type: "image/webp",
      }),
    ).resolves.toBe(blob);
    expect(during).toEqual({
      width: 1200,
      height: 400,
      ratio: 1,
      aspect: 3,
      background: new Color("#fff"),
    });
    expect(state).toEqual({ width: 400, height: 200, ratio: 2 });
    expect(camera.aspect).toBe(2);
    expect(scene.background).toBeNull();
    expect(canvas.toBlob).toHaveBeenCalledWith(expect.any(Function), "image/webp");
  });

  it("garde la taille du canevas par défaut, avec une caméra orthographique", async () => {
    const { canvas, gl } = renderer(new Blob());
    const camera = new OrthographicCamera(-2, 2, 1, -1);
    await captureViewer(gl, new Scene(), camera);
    expect(gl.setSize).toHaveBeenNthCalledWith(1, 400, 200, false);
    expect(canvas.toBlob).toHaveBeenCalledWith(expect.any(Function), "image/png");
  });

  it("n'étire pas la vue orthographique, qui reste entière, dans un autre format", async () => {
    const { gl } = renderer(new Blob());
    const camera = new OrthographicCamera(-2, 2, 1, -1);
    let during: unknown;
    gl.render.mockImplementationOnce(() => {
      during = [camera.left, camera.right, camera.top, camera.bottom];
    });
    await captureViewer(gl, new Scene(), camera, { width: 100, height: 100 });
    expect(during).toEqual([-2, 2, 2, -2]);
    expect([camera.left, camera.right, camera.top, camera.bottom]).toEqual([-2, 2, 1, -1]);
  });

  it("rend aussi avec une caméra quelconque", async () => {
    const { gl } = renderer(new Blob());
    await expect(captureViewer(gl, new Scene(), new Camera())).resolves.toBeInstanceOf(Blob);
  });

  it("échoue si le canevas ne produit pas d'image", async () => {
    const { gl } = renderer(null);
    await expect(captureViewer(gl, new Scene(), new PerspectiveCamera())).rejects.toThrow(
      "capture",
    );
  });
});
