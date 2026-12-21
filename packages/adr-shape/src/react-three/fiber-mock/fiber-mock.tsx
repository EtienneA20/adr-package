import { waitFor } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import {
  EventDispatcher,
  Group,
  Mesh,
  PerspectiveCamera,
  Scene,
  Vector3,
  type Vector2,
} from "three";
import { expect, vi, type Mock } from "vitest";

import type { IPart, IShapeDocument } from "../../document";
import { createMaterial } from "../../material";
import { twoPartDocument } from "../../test-utils";

/**
 * Simulation de react-three-fiber et de drei, réservée aux tests (jsdom n'a pas WebGL).
 *
 * @internal
 */
export interface IFiberMock {
  /** État lu par `useThree`. */
  state: Record<string, unknown>;
  /** Le canevas simulé rend ses enfants. */
  renderChildren: boolean;
  /** Dernières propriétés de `OrbitControls`. */
  orbit: { onStart?: () => void; onChange?: () => void; enableZoom?: boolean };
  /** La caméra orthographique de drei est rendue. */
  orthographic: boolean;
  /** Dernières propriétés d'`Environment`. */
  environment: { files?: string };
  /** Dernier rappel de `useFrame` : celui de l'ombre au sol. */
  frame: ((state: Record<string, unknown>) => void) | undefined;
}

/**
 * État courant de la simulation.
 *
 * @internal
 */
export const fiber: IFiberMock = {
  state: {},
  renderChildren: true,
  orbit: {},
  orthographic: false,
  environment: {},
  frame: undefined,
};

/**
 * Canevas simulé.
 *
 * @param props - Enfants de la scène.
 * @returns Un élément qui rend la scène, ou vide.
 */
function Canvas(props: { readonly children?: ReactNode }): ReactElement {
  return <div data-testid="canvas">{fiber.renderChildren ? props.children : null}</div>;
}

/**
 * Contrôles simulés, qui retiennent leurs propriétés.
 *
 * @param props - Propriétés.
 * @returns Rien.
 */
function OrbitControls(props: IFiberMock["orbit"]): null {
  Object.assign(fiber, { orbit: props });
  return null;
}

/**
 * Environnement simulé, qui retient ses propriétés.
 *
 * @param props - Fichier et sources de lumière.
 * @returns Les sources de lumière.
 */
function Environment(props: {
  readonly files?: string;
  readonly children?: ReactNode;
}): ReactElement {
  Object.assign(fiber, { environment: props });
  return <>{props.children}</>;
}

/**
 * Retient le rappel de rendu d'une image.
 *
 * @param callback - Rappel.
 */
function useFrame(callback: (state: Record<string, unknown>) => void): void {
  fiber.frame = callback;
}

/**
 * Lit l'état simulé.
 *
 * @param selector - Sélecteur.
 * @returns La valeur choisie.
 */
function useThree(selector: (state: Record<string, unknown>) => unknown): unknown {
  return selector(fiber.state);
}

/**
 * Source de lumière simulée.
 *
 * @returns Rien.
 */
function Lightformer(): null {
  return null;
}

/**
 * Caméra orthographique simulée, qui note son rendu.
 *
 * @returns Rien.
 */
function OrthographicCamera(): null {
  Object.assign(fiber, { orthographic: true });
  return null;
}

/**
 * Module `@react-three/fiber` simulé.
 *
 * @internal
 */
export const fiberModule = { Canvas, useFrame, useThree };

/**
 * Module `@react-three/drei` simulé.
 *
 * @internal
 */
export const dreiModule = { OrbitControls, Environment, Lightformer, OrthographicCamera };

/**
 * Scène, caméra et contrôles réels de three.js, moteur de rendu factice.
 *
 * @returns L'état lu par `useThree`.
 * @internal
 */
export function threeState() {
  const controls = Object.assign(new EventDispatcher(), {
    target: new Vector3(),
    update: vi.fn() as Mock,
  });
  return {
    scene: new Scene(),
    camera: new PerspectiveCamera(35, 2, 0.01, 100),
    controls,
    size: { width: 400, height: 200 },
    invalidate: vi.fn() as Mock,
    gl: {
      domElement: {
        style: document.createElement("canvas").style,
        toBlob: (callback: (blob: Blob) => void) => {
          callback(new Blob(["png"]));
        },
      },
      getSize: (target: Vector2) => target.set(400, 200),
      getPixelRatio: () => 1,
      setPixelRatio: vi.fn() as Mock,
      setSize: vi.fn() as Mock,
      render: vi.fn() as Mock,
      getRenderTarget: () => null,
      setRenderTarget: vi.fn() as Mock,
    },
  };
}

/**
 * Remet la simulation dans son état initial (avant chaque test).
 *
 * @internal
 */
export function resetFiber(): void {
  Object.assign(fiber, {
    state: threeState(),
    renderChildren: true,
    orbit: {},
    orthographic: false,
    environment: {},
    frame: undefined,
  });
}

/**
 * Direction unitaire de la caméra vers le point visé par les contrôles.
 *
 * @returns La direction.
 * @internal
 */
export function cameraDirection(): Vector3 {
  const { camera, controls } = fiber.state as ReturnType<typeof threeState>;
  return camera.position.clone().sub(controls.target).normalize();
}

/**
 * Groupe racine ajouté à la scène par la visionneuse.
 *
 * @returns Le groupe.
 * @internal
 */
export function viewerRoot(): Group | undefined {
  const { scene } = fiber.state as ReturnType<typeof threeState>;
  return scene.children.find((child): child is Group => child instanceof Group);
}

/**
 * Document de deux pièces.
 *
 * @internal
 */
export const DOCUMENT = twoPartDocument();

/**
 * Document de test habillé : toutes les pièces dans un même matériau.
 *
 * @param materialId - Matériau des pièces.
 * @returns Le document.
 * @internal
 */
export function dressedDocument(materialId = "noyer"): IShapeDocument {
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
 * @internal
 */
export async function firstMaterial(): Promise<unknown> {
  let material: unknown;
  await waitFor(() => {
    const object = viewerRoot()?.children[0];
    const mesh = object?.children.find((child): child is Mesh => child instanceof Mesh);
    expect(mesh).toBeDefined();
    material = Array.isArray(mesh?.material) ? mesh.material[0] : mesh?.material;
  });
  return material;
}
