import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef, type ReactElement } from "react";
import { Mesh, OrthographicCamera, Vector3, type Object3D } from "three";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createTextureCache } from "../../three";
import { EViewPreset, EViewProjection } from "../../view-options";
import type { threeState } from "../fiber-mock";
import {
  cameraDirection,
  DOCUMENT,
  dressedDocument,
  fiber,
  firstMaterial,
  resetFiber,
  viewerRoot,
} from "../fiber-mock";
import { ShapeViewer, type IShapeViewerHandle } from "../shape-viewer";

vi.mock("@react-three/fiber", async () => (await import("../fiber-mock")).fiberModule);
vi.mock("@react-three/drei", async () => (await import("../fiber-mock")).dreiModule);

describe("ViewerScene", () => {
  beforeEach(resetFiber);

  it("redessine la vue quand une texture arrive", async () => {
    const textures = createTextureCache();
    let notify: (() => void) | undefined;
    vi.spyOn(textures, "subscribe").mockImplementation((listener) => {
      notify = listener;
      return () => undefined;
    });
    render(<ShapeViewer document={dressedDocument()} debounceMs={0} textures={textures} />);
    await firstMaterial();
    const { invalidate } = fiber.state as ReturnType<typeof threeState>;
    invalidate.mockClear();
    notify?.();
    expect(invalidate).toHaveBeenCalledTimes(1);
  });

  it("dessine l'ombre au sol une seule fois par maillage", async () => {
    render(<ShapeViewer document={DOCUMENT} debounceMs={0} />);
    await waitFor(() => {
      expect(fiber.frame).toBeDefined();
    });
    const state = fiber.state as ReturnType<typeof threeState>;
    const plane = state.scene.children.find((child) => child instanceof Mesh);
    expect(plane).toBeDefined();
    fiber.frame?.(fiber.state);
    const drawn = state.gl.render.mock.calls.length;
    expect(drawn).toBeGreaterThan(0);
    fiber.frame?.(fiber.state);
    expect(state.gl.render).toHaveBeenCalledTimes(drawn);
  });

  it("garde la pièce entière devant le plan proche, et la caméra hors d'elle", async () => {
    render(<ShapeViewer document={DOCUMENT} debounceMs={0} view={EViewPreset.SIDE} />);
    await waitFor(() => {
      expect(viewerRoot()?.children).toHaveLength(1);
    });
    const { camera, controls } = fiber.state as ReturnType<typeof threeState>;
    const framed = camera.position.distanceTo(controls.target);
    // La caméra s'approche trop : elle est ramenée devant la pièce, que le plan proche épargne.
    camera.position.lerp(controls.target, 0.999);
    act(() => {
      fiber.orbit.onChange?.();
    });
    const distance = camera.position.distanceTo(controls.target);
    expect(distance).toBeGreaterThan(0.001 * framed);
    expect(controls).toMatchObject({ minDistance: distance });
    expect(camera.near).toBeLessThan(distance);
    expect(camera.near).toBeGreaterThan(0);
  });

  it("recadre sans changer l'angle de vue", async () => {
    const ref = createRef<IShapeViewerHandle>();
    render(<ShapeViewer ref={ref} document={DOCUMENT} debounceMs={0} view={EViewPreset.FRONT} />);
    await waitFor(() => {
      expect(viewerRoot()?.children).toHaveLength(1);
    });
    const { camera, controls } = fiber.state as ReturnType<typeof threeState>;
    const before = camera.position.clone();
    act(() => {
      fiber.orbit.onStart?.();
    });
    const shift = new Vector3(0.3, 0.1, 0);
    camera.position.add(shift);
    controls.target.add(shift);
    act(() => {
      ref.current?.recenter();
    });
    expect(camera.position.distanceTo(before)).toBeLessThan(1e-9);
    expect(cameraDirection().z).toBeCloseTo(1, 6);
  });

  it("annonce l'orientation de la caméra à chaque mouvement", async () => {
    const onOrientationChange = vi.fn();
    render(
      <ShapeViewer
        document={DOCUMENT}
        debounceMs={0}
        view={EViewPreset.SIDE}
        onOrientationChange={onOrientationChange}
      />,
    );
    await waitFor(() => {
      expect(onOrientationChange).toHaveBeenCalled();
    });
    expect(onOrientationChange).toHaveBeenLastCalledWith({
      azimuth: expect.closeTo(90, 6) as number,
      elevation: expect.closeTo(0, 6) as number,
    });
    const { camera, controls } = fiber.state as ReturnType<typeof threeState>;
    const distance = camera.position.distanceTo(controls.target);
    camera.position.copy(controls.target).add(new Vector3(0, 0, distance));
    camera.lookAt(controls.target);
    act(() => {
      fiber.orbit.onChange?.();
    });
    expect(onOrientationChange).toHaveBeenLastCalledWith({
      azimuth: expect.closeTo(0, 6) as number,
      elevation: expect.closeTo(0, 6) as number,
    });
  });

  it("garde le zoom quand l'annonce de l'orientation change d'identité", async () => {
    const viewer = (): ReactElement => (
      <ShapeViewer
        document={DOCUMENT}
        debounceMs={0}
        view={EViewPreset.FRONT}
        onOrientationChange={() => undefined}
      />
    );
    const { rerender } = render(viewer());
    await waitFor(() => {
      expect(viewerRoot()?.children).toHaveLength(1);
    });
    const { camera } = fiber.state as ReturnType<typeof threeState>;
    camera.position.multiplyScalar(1.5);
    const zoomed = camera.position.toArray();
    rerender(viewer());
    expect(camera.position.toArray()).toEqual(zoomed);
  });

  it("capture une autre vue sans bouger celle de l'écran, puis redessine", async () => {
    const ref = createRef<IShapeViewerHandle>();
    render(<ShapeViewer ref={ref} document={DOCUMENT} debounceMs={0} view={EViewPreset.FRONT} />);
    await waitFor(() => {
      expect(viewerRoot()?.children).toHaveLength(1);
    });
    const { gl, camera, invalidate } = fiber.state as ReturnType<typeof threeState>;
    const before = camera.position.clone();
    invalidate.mockClear();
    gl.render.mockClear();
    await ref.current?.capture({ view: EViewPreset.TOP });
    const used = gl.render.mock.calls[0]?.[1] as Object3D;
    expect(used).not.toBe(camera);
    expect(used.position.y).toBeGreaterThan(before.y);
    expect(camera.position.toArray()).toEqual(before.toArray());
    expect(invalidate).toHaveBeenCalled();
    gl.render.mockClear();
    await ref.current?.capture();
    expect(gl.render.mock.calls[0]?.[1]).toBe(camera);
  });

  it("change de projection en gardant l'angle de vue", async () => {
    const { rerender } = render(
      <ShapeViewer document={DOCUMENT} debounceMs={0} view={EViewPreset.TOP} />,
    );
    await waitFor(() => {
      expect(viewerRoot()?.children).toHaveLength(1);
    });
    expect(fiber.orthographic).toBe(false);
    act(() => {
      fiber.orbit.onStart?.();
    });
    const camera = new OrthographicCamera();
    Object.assign(fiber.state, { camera });
    rerender(
      <ShapeViewer
        document={DOCUMENT}
        debounceMs={0}
        view={EViewPreset.TOP}
        projection={EViewProjection.ORTHOGRAPHIC}
      />,
    );
    expect(fiber.orthographic).toBe(true);
    expect(cameraDirection().y).toBeLessThanOrEqual(1);
    const { controls } = fiber.state as ReturnType<typeof threeState>;
    expect(camera.position.clone().sub(controls.target).normalize().y).toBeCloseTo(1, 6);
    expect(camera.zoom).toBeGreaterThan(1);
    expect(controls).toMatchObject({
      minZoom: expect.closeTo(camera.zoom / 6, 6) as number,
      maxZoom: expect.closeTo(camera.zoom * 60, 6) as number,
    });
  });

  it("dessine les arêtes sur demande", async () => {
    const { rerender } = render(<ShapeViewer document={DOCUMENT} debounceMs={0} edges />);
    const mesh = (): Object3D | undefined => viewerRoot()?.children[0]?.children[0];
    await waitFor(() => {
      expect(mesh()?.children).toHaveLength(1);
    });
    rerender(<ShapeViewer document={DOCUMENT} debounceMs={0} />);
    expect(mesh()?.children).toHaveLength(0);
  });

  it("laisse la page défiler jusqu'au premier clic", () => {
    render(<ShapeViewer document={DOCUMENT} activationHint="Cliquez d'abord" />);
    const viewer = screen.getByRole("img");
    const { style } = (fiber.state as ReturnType<typeof threeState>).gl.domElement;
    expect(fiber.orbit.enableZoom).toBe(false);
    expect(style.touchAction).toBe("pan-x pan-y");
    fireEvent.wheel(viewer);
    expect(screen.getByText("Cliquez d'abord")).toBeInTheDocument();
    fireEvent.pointerDown(viewer);
    expect(fiber.orbit.enableZoom).toBe(true);
    expect(style.touchAction).toBe("none");
  });

  it("occupe tout l'écran à la demande", async () => {
    const ref = createRef<IShapeViewerHandle>();
    const onFullscreenChange = vi.fn();
    render(<ShapeViewer ref={ref} document={DOCUMENT} onFullscreenChange={onFullscreenChange} />);
    const viewer = screen.getByRole("img");
    viewer.requestFullscreen = vi.fn(() => {
      Object.defineProperty(document, "fullscreenElement", { configurable: true, value: viewer });
      viewer.dispatchEvent(new Event("fullscreenchange"));
      return Promise.resolve();
    });
    await act(async () => {
      await ref.current?.toggleFullscreen();
    });
    Reflect.deleteProperty(document, "fullscreenElement");
    expect(onFullscreenChange).toHaveBeenCalledWith(true);
    expect(viewer).toHaveStyle({ height: "100%" });
    expect(fiber.orbit.enableZoom).toBe(true);
  });
});
