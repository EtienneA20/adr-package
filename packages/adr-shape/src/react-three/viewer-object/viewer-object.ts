import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { Box3, Color, Group, Mesh, type Material, type Object3D, type Scene } from "three";

import type { IDocumentMesh, IMeshGroup } from "../../mesh";
import { createDocumentObject, createPreviewMaterials } from "../../three";
import { addMeshEdges } from "../mesh-edges";

/** La scène est à l'échelle du mètre (D-042) : éclairage et ombres réalistes. */
const MILLIMETRE = 0.001;

/**
 * Boîte englobante d'un objet de document, dans la scène (mètres).
 *
 * @param object - Objet créé par `createDocumentObject`.
 * @returns La boîte, ou `undefined` si l'objet est vide.
 */
function sceneBounds(object: Object3D): Box3 | undefined {
  const holder = new Group();
  holder.scale.setScalar(MILLIMETRE);
  holder.add(object);
  holder.updateWorldMatrix(true, true);
  const box = new Box3().setFromObject(holder);
  holder.remove(object);
  return box.isEmpty() ? undefined : box;
}

/**
 * Libère les géométries d'un objet (les matériaux appartiennent à la scène ou à l'application).
 *
 * @param object - Objet.
 */
function disposeGeometries(object: Object3D): void {
  object.traverse((child) => {
    if (child instanceof Mesh) (child as Mesh).geometry.dispose();
  });
}

/**
 * Change le fond de la scène.
 *
 * @param scene - Scène.
 * @param background - Couleur CSS, ou `undefined` pour un fond transparent.
 */
function setBackground(scene: Scene, background: string | undefined): void {
  scene.background = background === undefined ? null : new Color(background);
}

/**
 * Place l'objet d'un document dans la scène de react-three-fiber, à l'échelle du mètre, et le
 * remplace (géométries libérées) à chaque nouveau maillage. Les matériaux d'aperçu, créés une
 * fois, sont libérés au démontage.
 *
 * @param mesh - Maillage du document.
 * @param materialFor - Matériau d'une zone ; matériaux d'aperçu sinon.
 * @param appearance - Fond (couleur CSS, transparent sinon) et arêtes vives dessinées ou non.
 * @returns La boîte englobante de l'objet (mètres), absente sans maillage.
 * @internal
 */
export function useViewerObject(
  mesh: IDocumentMesh | undefined,
  materialFor: ((group: IMeshGroup, partId: string) => Material) | undefined,
  appearance: { readonly background: string | undefined; readonly edges: boolean },
): Box3 | undefined {
  const { background, edges } = appearance;
  const scene = useThree((state) => state.scene);
  const invalidate = useThree((state) => state.invalidate);
  const root = useMemo(() => new Group(), []);
  const preview = useMemo(() => createPreviewMaterials(), []);
  const object = useMemo(
    () =>
      mesh &&
      createDocumentObject(mesh, {
        materialFor: materialFor ?? ((group: IMeshGroup) => preview[group.kind]),
      }),
    [mesh, materialFor, preview],
  );
  useEffect(() => {
    root.scale.setScalar(MILLIMETRE);
    scene.add(root);
    return () => {
      scene.remove(root);
      for (const material of Object.values(preview)) material.dispose();
    };
  }, [scene, root, preview]);
  useEffect(() => {
    setBackground(scene, background);
    invalidate();
  }, [scene, background, invalidate]);
  useEffect(() => {
    if (!object) return;
    root.add(object);
    invalidate();
    return () => {
      root.remove(object);
      disposeGeometries(object);
    };
  }, [root, object, invalidate]);
  useEffect(() => {
    if (!object || !edges) return;
    const removeEdges = addMeshEdges(object);
    invalidate();
    return () => {
      removeEdges();
      invalidate();
    };
  }, [object, edges, invalidate]);
  return useMemo(() => object && sceneBounds(object), [object]);
}
