import { EdgesGeometry, LineBasicMaterial, LineSegments, Mesh, type Object3D } from "three";

/** Angle entre deux faces à partir duquel leur arête est dessinée (degrés). */
const EDGE_ANGLE = 25;

/** Opacité des arêtes : visibles sans alourdir une pièce aux arêtes serrées. */
const EDGE_OPACITY = 0.55;

/**
 * Dessine les arêtes vives d'un objet (contours et ruptures de pente), comme un modeleur.
 *
 * @param object - Objet, modifié en place : chaque maillage reçoit ses arêtes en enfant.
 * @returns La fonction qui retire les arêtes et libère leurs ressources.
 * @internal
 */
export function addMeshEdges(object: Object3D): () => void {
  const material = new LineBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: EDGE_OPACITY,
  });
  const meshes: Mesh[] = [];
  object.traverse((child) => {
    if (child instanceof Mesh) meshes.push(child as Mesh);
  });
  const lines = meshes.map((mesh) => {
    const line = new LineSegments(new EdgesGeometry(mesh.geometry, EDGE_ANGLE), material);
    mesh.add(line);
    return line;
  });
  return () => {
    for (const line of lines) {
      line.removeFromParent();
      line.geometry.dispose();
    }
    material.dispose();
  };
}
