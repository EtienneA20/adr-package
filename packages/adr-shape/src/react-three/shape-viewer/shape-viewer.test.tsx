import { act, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { Color, MeshBasicMaterial, MeshPhysicalMaterial, OrthographicCamera, Vector3 } from "three";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createDocument } from "../../document";
import { createTextureCache } from "../../three";
import { EViewPreset } from "../../view-options";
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
import { ShapeViewer, type IShapeViewerHandle } from "./shape-viewer";

vi.mock("@react-three/fiber", async () => (await import("../fiber-mock")).fiberModule);
vi.mock("@react-three/drei", async () => (await import("../fiber-mock")).dreiModule);

describe("ShapeViewer", () => {
  beforeEach(resetFiber);

  it("affiche le document maillé, à l'échelle du mètre, cadré de trois quarts", async () => {
    render(
      <ShapeViewer
        document={DOCUMENT}
        debounceMs={0}
        label="Lame"
        height={300}
        background="#ffffff"
      />,
    );
    const image = screen.getByRole("img", { name: "Lame" });
    expect(image).toHaveStyle({ height: "300px" });
    await waitFor(() => {
      expect(viewerRoot()?.children).toHaveLength(1);
    });
    expect(viewerRoot()?.scale.x).toBe(0.001);
    expect(cameraDirection().distanceTo(new Vector3(1, 0.8, 1).normalize())).toBeLessThan(1e-9);
    expect((fiber.state as ReturnType<typeof threeState>).scene.background).toEqual(
      new Color("#ffffff"),
    );
    expect(fiber.environment.files).toBeUndefined();
    expect(fiber.frame).toBeDefined();
  });

  it("reçoit une classe et des styles", () => {
    render(
      <ShapeViewer
        document={DOCUMENT}
        height={300}
        className="apercu"
        style={{ borderRadius: 8 }}
      />,
    );
    expect(screen.getByRole("img")).toHaveClass("apercu");
    expect(screen.getByRole("img")).toHaveStyle({ borderRadius: "8px", height: "300px" });
  });

  it("change de vue par sa ref et l'annonce", async () => {
    const ref = createRef<IShapeViewerHandle>();
    const onViewChange = vi.fn();
    render(
      <ShapeViewer ref={ref} document={DOCUMENT} debounceMs={0} onViewChange={onViewChange} />,
    );
    await waitFor(() => {
      expect(viewerRoot()?.children).toHaveLength(1);
    });
    act(() => {
      ref.current?.setView(EViewPreset.TOP);
    });
    expect(onViewChange).toHaveBeenCalledWith(EViewPreset.TOP);
    // La vue tourne jusqu'à la vue demandée.
    await waitFor(() => {
      expect(cameraDirection().y).toBeCloseTo(1, 6);
    });
  });

  it("laisse la caméra libre après une rotation, même si le document change", async () => {
    const onViewChange = vi.fn();
    const { rerender } = render(
      <ShapeViewer
        document={DOCUMENT}
        debounceMs={0}
        onViewChange={onViewChange}
        defaultView={EViewPreset.FRONT}
      />,
    );
    await waitFor(() => {
      expect(viewerRoot()?.children).toHaveLength(1);
    });
    expect(cameraDirection().z).toBeCloseTo(1, 6);
    act(() => {
      fiber.orbit.onStart?.();
    });
    act(() => {
      fiber.orbit.onStart?.();
    });
    expect(onViewChange).toHaveBeenCalledTimes(1);
    expect(onViewChange).toHaveBeenCalledWith(undefined);
    const { camera } = fiber.state as ReturnType<typeof threeState>;
    camera.position.set(5, 5, 5);
    const edited = { ...DOCUMENT, parts: DOCUMENT.parts.slice(0, 1) };
    rerender(
      <ShapeViewer
        document={edited}
        debounceMs={0}
        onViewChange={onViewChange}
        defaultView={EViewPreset.FRONT}
      />,
    );
    await waitFor(() => {
      expect(viewerRoot()?.children[0]?.children).toHaveLength(1);
    });
    expect(camera.position.toArray()).toEqual([5, 5, 5]);
  });

  it("suit la vue contrôlée", async () => {
    const { rerender } = render(
      <ShapeViewer document={DOCUMENT} debounceMs={0} view={EViewPreset.FRONT} />,
    );
    await waitFor(() => {
      expect(viewerRoot()?.children).toHaveLength(1);
    });
    rerender(<ShapeViewer document={DOCUMENT} debounceMs={0} view={EViewPreset.SIDE} />);
    await waitFor(() => {
      expect(cameraDirection().x).toBeCloseTo(1, 6);
    });
    rerender(<ShapeViewer document={DOCUMENT} debounceMs={0} />);
    expect(cameraDirection().x).toBeCloseTo(1, 6);
  });

  it("capture la vue, ou refuse tant que la scène n'est pas prête", async () => {
    const ref = createRef<IShapeViewerHandle>();
    const { unmount } = render(<ShapeViewer ref={ref} document={DOCUMENT} />);
    await expect(ref.current?.capture({ width: 100, height: 50 })).resolves.toBeInstanceOf(Blob);
    unmount();
    fiber.renderChildren = false;
    render(<ShapeViewer ref={ref} document={DOCUMENT} />);
    await expect(ref.current?.capture()).rejects.toThrow("pas encore prête");
  });

  it("utilise l'HDRI, les matériaux fournis et retire la scène au démontage", async () => {
    const material = new MeshBasicMaterial();
    const materialFor = vi.fn(() => material);
    const { unmount } = render(
      <ShapeViewer
        document={DOCUMENT}
        debounceMs={0}
        materialFor={materialFor}
        environment={{ files: "/studio.hdr", intensity: 0.5 }}
        shadows={false}
      />,
    );
    await waitFor(() => {
      expect(materialFor).toHaveBeenCalled();
    });
    expect(fiber.environment.files).toBe("/studio.hdr");
    expect(fiber.frame).toBeUndefined();
    unmount();
    expect(viewerRoot()).toBeUndefined();
  });

  it("rend les matériaux du document, ou l'aperçu neutre sur demande", async () => {
    const document = dressedDocument();
    const { rerender } = render(<ShapeViewer document={document} debounceMs={0} />);
    const material = await firstMaterial();
    expect(material).toBeInstanceOf(MeshPhysicalMaterial);
    expect((material as MeshPhysicalMaterial).userData).toEqual({ materialId: "noyer" });
    rerender(<ShapeViewer document={document} debounceMs={0} materials="preview" />);
    await waitFor(async () => {
      expect(await firstMaterial()).not.toBeInstanceOf(MeshPhysicalMaterial);
    });
  });

  it("garde les matériaux pendant l'édition, les recrée quand l'apparence change", async () => {
    const document = dressedDocument();
    const { rerender } = render(<ShapeViewer document={document} debounceMs={0} />);
    const first = (await firstMaterial()) as MeshPhysicalMaterial;
    const disposed = vi.fn();
    first.addEventListener("dispose", disposed);
    const renamed = { ...document, parts: document.parts.map((part) => ({ ...part, name: "x" })) };
    rerender(<ShapeViewer document={renamed} debounceMs={0} />);
    expect(await firstMaterial()).toBe(first);
    expect(disposed).not.toHaveBeenCalled();
    rerender(<ShapeViewer document={dressedDocument("erable")} debounceMs={0} />);
    await waitFor(async () => {
      expect(((await firstMaterial()) as MeshPhysicalMaterial).userData).toEqual({
        materialId: "erable",
      });
    });
    expect(disposed).toHaveBeenCalled();
  });

  it("ne libère pas le cache de textures fourni", async () => {
    const textures = createTextureCache();
    const dispose = vi.spyOn(textures, "dispose");
    const { unmount } = render(
      <ShapeViewer document={dressedDocument()} debounceMs={0} textures={textures} />,
    );
    await firstMaterial();
    unmount();
    expect(dispose).not.toHaveBeenCalled();
  });

  it("cadre aussi sans contrôles orbitaux, avec une caméra orthographique", async () => {
    const camera = new OrthographicCamera();
    Object.assign(fiber.state, { camera, controls: null });
    render(<ShapeViewer document={DOCUMENT} debounceMs={0} view={EViewPreset.SIDE} />);
    await waitFor(() => {
      expect(camera.position.x).toBeGreaterThan(0);
    });
  });

  it("ne cadre rien pour un document sans pièce", async () => {
    const { camera } = fiber.state as ReturnType<typeof threeState>;
    render(<ShapeViewer document={createDocument()} debounceMs={0} />);
    await waitFor(() => {
      expect(viewerRoot()?.children).toHaveLength(1);
    });
    expect(camera.position.toArray()).toEqual([0, 0, 0]);
    expect(fiber.frame).toBeUndefined();
  });
});
