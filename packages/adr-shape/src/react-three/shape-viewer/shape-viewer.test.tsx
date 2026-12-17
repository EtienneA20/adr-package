import { act, render, screen, waitFor } from "@testing-library/react";
import { createRef, type ReactNode } from "react";
import {
  Color,
  EventDispatcher,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  OrthographicCamera,
  PerspectiveCamera,
  Scene,
  Vector3,
  type Vector2,
} from "three";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createDocument, type IPart, type IShapeDocument } from "../../document";
import { createMaterial } from "../../material";
import { twoPartDocument } from "../../test-utils";
import { createTextureCache } from "../../three";
import { EViewPreset } from "../view-preset";
import { ShapeViewer, type IShapeViewerHandle } from "./shape-viewer";

/** État partagé avec les simulations de react-three-fiber et de drei (jsdom n'a pas WebGL). */
interface IFiberMock {
  /** État lu par `useThree`. */
  state: Record<string, unknown>;
  /** Le canevas simulé rend ses enfants. */
  renderChildren: boolean;
  /** Dernières propriétés de `OrbitControls`. */
  orbit: { onStart?: () => void };
  /** Dernières propriétés d'`Environment`. */
  environment: { files?: string };
  /** Dernières propriétés de `ContactShadows`. */
  shadow: object | undefined;
}

const fiber = vi.hoisted((): IFiberMock => ({
  state: {},
  renderChildren: true,
  orbit: {},
  environment: {},
  shadow: undefined,
}));

vi.mock("@react-three/fiber", () => ({
  Canvas: ({ children }: { children: ReactNode }) => (
    <div data-testid="canvas">{fiber.renderChildren ? children : null}</div>
  ),
  useThree: (selector: (state: Record<string, unknown>) => unknown) => selector(fiber.state),
}));

vi.mock("@react-three/drei", () => ({
  OrbitControls: (props: { onStart?: () => void }) => {
    fiber.orbit = props;
    return null;
  },
  Environment: (props: { files?: string; children?: ReactNode }) => {
    fiber.environment = props;
    return <>{props.children}</>;
  },
  Lightformer: () => null,
  ContactShadows: (props: object) => {
    fiber.shadow = props;
    return null;
  },
}));

/**
 * Scène, caméra et contrôles réels de three.js, moteur de rendu factice.
 *
 * @returns L'état lu par `useThree`.
 */
function threeState() {
  const controls = Object.assign(new EventDispatcher(), { target: new Vector3(), update: vi.fn() });
  return {
    scene: new Scene(),
    camera: new PerspectiveCamera(35, 2, 0.01, 100),
    controls,
    size: { width: 400, height: 200 },
    invalidate: vi.fn(),
    gl: {
      domElement: {
        toBlob: (callback: (blob: Blob) => void) => {
          callback(new Blob(["png"]));
        },
      },
      getSize: (target: Vector2) => target.set(400, 200),
      getPixelRatio: () => 1,
      setPixelRatio: vi.fn(),
      setSize: vi.fn(),
      render: vi.fn(),
    },
  };
}

/**
 * Direction unitaire de la caméra vers le point visé par les contrôles.
 *
 * @returns La direction.
 */
function cameraDirection(): Vector3 {
  const { camera, controls } = fiber.state as ReturnType<typeof threeState>;
  return camera.position.clone().sub(controls.target).normalize();
}

/**
 * Groupe racine ajouté à la scène par la visionneuse.
 *
 * @returns Le groupe.
 */
function viewerRoot(): Group | undefined {
  const { scene } = fiber.state as ReturnType<typeof threeState>;
  return scene.children.find((child): child is Group => child instanceof Group);
}

const DOCUMENT = twoPartDocument();

/**
 * Document de test habillé : toutes les pièces dans un même matériau.
 *
 * @param materialId - Matériau des pièces.
 * @returns Le document.
 */
function dressedDocument(materialId = "noyer"): IShapeDocument {
  const appearance: IPart["appearance"] = { materialId, zoneMaterials: {}, patterns: [] };
  return {
    ...DOCUMENT,
    materials: [
      createMaterial({ id: "noyer", color: "#6b4a32" }),
      createMaterial({ id: "erable", color: "#e8d6b0" }),
    ],
    parts: DOCUMENT.parts.map((part) => ({ ...part, appearance })),
  };
}

/**
 * Matériau de la première zone de la première pièce affichée.
 *
 * @returns Le matériau, une fois le document maillé.
 */
async function firstMaterial(): Promise<unknown> {
  let material: unknown;
  await waitFor(() => {
    const object = viewerRoot()?.children[0];
    const mesh = object?.children.find((child): child is Mesh => child instanceof Mesh);
    expect(mesh).toBeDefined();
    material = Array.isArray(mesh?.material) ? mesh.material[0] : mesh?.material;
  });
  return material;
}

describe("ShapeViewer", () => {
  beforeEach(() => {
    Object.assign(fiber, {
      state: threeState(),
      renderChildren: true,
      orbit: {},
      environment: {},
      shadow: undefined,
    });
  });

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
    expect(fiber.shadow).toMatchObject({ frames: 1 });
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
    expect(cameraDirection().y).toBeCloseTo(1, 6);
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
    expect(cameraDirection().x).toBeCloseTo(1, 6);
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
    expect(fiber.shadow).toBeUndefined();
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
    expect(fiber.shadow).toBeUndefined();
  });
});
