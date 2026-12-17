import { Mesh, type Material, type Object3D } from "three";

/**
 * Libère les géométries et les matériaux des `Mesh` d'un objet et de ses descendants. Les
 * textures ne sont pas libérées directement, car elles peuvent être partagées ; celles que crée
 * `toThreeMaterial` appartiennent à leur matériau et sont libérées avec lui.
 *
 * À utiliser avant de remplacer ou de retirer l'objet d'un document (`createDocumentObject`).
 *
 * @param object - Objet racine.
 * @example
 * ```ts
 * scene.remove(object);
 * disposeObject(object);
 * ```
 * @since 0.1.0
 */
export function disposeObject(object: Object3D): void {
  // Un matériau partagé par plusieurs pièces n'est libéré qu'une fois.
  const materials = new Set<Material>();
  object.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    const { geometry, material } = child as Mesh;
    geometry.dispose();
    for (const item of Array.isArray(material) ? material : [material]) materials.add(item);
  });
  for (const material of materials) material.dispose();
}
