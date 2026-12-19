import { itemAt } from "../../assert";
import { mergeDocumentMesh, type IDocumentMesh, type IMeshData } from "../../mesh-data";
import { EStlFormat } from "../stl-format";

/** Octets d'un triangle en STL binaire : normale, trois sommets, attribut. */
const TRIANGLE_BYTES = 50;
/** Taille de l'en-tête d'un STL binaire. */
const HEADER_BYTES = 80;

/**
 * Coordonnées des trois sommets d'un triangle et sa normale (produit vectoriel normé ; nulle
 * pour un triangle dégénéré).
 *
 * @param mesh - Maillage.
 * @param corner - Indice du premier coin du triangle dans `indices`.
 * @returns Douze valeurs : normale puis sommets.
 */
function facet(mesh: IMeshData, corner: number): number[] {
  const vertices = [0, 1, 2].flatMap((k) => {
    const vertex = 3 * itemAt(mesh.indices, corner + k);
    return [0, 1, 2].map((axis) => itemAt(mesh.positions, vertex + axis));
  });
  const at = (index: number): number => itemAt(vertices, index);
  const [ux, uy, uz] = [at(3) - at(0), at(4) - at(1), at(5) - at(2)];
  const [vx, vy, vz] = [at(6) - at(0), at(7) - at(1), at(8) - at(2)];
  const normal = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  const length = Math.hypot(...normal) || 1;
  return [...normal.map((value) => value / length), ...vertices];
}

/**
 * STL binaire : en-tête de 80 octets (nom, en UTF-8 tronqué), nombre de triangles, puis par
 * triangle la normale, les trois sommets (flottants 32 bits, petit-boutiste) et un attribut nul.
 *
 * @param mesh - Maillage.
 * @param name - Nom écrit dans l'en-tête.
 * @returns Les octets.
 */
function binaryStl(mesh: IMeshData, name: string): Uint8Array {
  const count = mesh.indices.length / 3;
  const bytes = new Uint8Array(HEADER_BYTES + 4 + count * TRIANGLE_BYTES);
  // Un en-tête qui commence par « solid » ferait prendre le fichier pour un STL ASCII.
  bytes.set(new TextEncoder().encode(`adr-shape ${name}`).subarray(0, HEADER_BYTES));
  const view = new DataView(bytes.buffer);
  view.setUint32(HEADER_BYTES, count, true);
  for (let triangle = 0; triangle < count; triangle++) {
    const offset = HEADER_BYTES + 4 + triangle * TRIANGLE_BYTES;
    facet(mesh, 3 * triangle).forEach((value, index) => {
      view.setFloat32(offset + 4 * index, value, true);
    });
  }
  return bytes;
}

/**
 * Nombre écrit en STL ASCII : sept chiffres significatifs (précision d'un flottant 32 bits).
 *
 * @param value - Valeur.
 * @returns Le texte.
 */
function formatNumber(value: number): string {
  return String(Number(value.toPrecision(7)));
}

/**
 * STL ASCII.
 *
 * @param mesh - Maillage.
 * @param name - Nom du solide (espaces remplacés).
 * @returns Le texte.
 */
function asciiStl(mesh: IMeshData, name: string): string {
  const solid = name.replace(/\s+/g, "_");
  const lines = [`solid ${solid}`];
  for (let corner = 0; corner < mesh.indices.length; corner += 3) {
    const values = facet(mesh, corner).map((value) => formatNumber(value));
    const triple = (start: number): string => values.slice(start, start + 3).join(" ");
    lines.push(
      `  facet normal ${triple(0)}`,
      "    outer loop",
      `      vertex ${triple(3)}`,
      `      vertex ${triple(6)}`,
      `      vertex ${triple(9)}`,
      "    endloop",
      "  endfacet",
    );
  }
  lines.push(`endsolid ${solid}`, "");
  return lines.join("\n");
}

/**
 * Options de `exportStl`.
 *
 * @example
 * ```ts
 * const options: IExportStlOptions = { format: EStlFormat.ASCII, name: "plaque" };
 * ```
 * @since 0.1.0
 */
export interface IExportStlOptions {
  /** Encodage (défaut : binaire). */
  readonly format?: EStlFormat;
  /** Nom du solide (défaut `mesh`). */
  readonly name?: string;
}

/**
 * Exporte un maillage au format STL, en millimètres (l'unité attendue par les logiciels
 * d'impression 3D et d'usinage). Un maillage de document est d'abord fusionné, placements
 * appliqués. Les normales de facette sont recalculées depuis les sommets ; les zones, normales
 * lissées et coordonnées de texture ne sont pas conservées (le format ne les connaît pas).
 *
 * À utiliser pour l'impression 3D ou la fabrication ; pour un aperçu fidèle, préférer GLB.
 *
 * @param mesh - Maillage d'une pièce, ou d'un document.
 * @param options - Encodage (binaire par défaut) et nom du solide (`mesh` par défaut).
 * @returns Les octets du fichier en binaire, son texte en ASCII.
 * @example
 * ```ts
 * const bytes = exportStl(meshDocument(document)) as Uint8Array;
 * const blob = new Blob([bytes], { type: "model/stl" });
 * const text = exportStl(meshPart(part), { format: EStlFormat.ASCII, name: "plaque" });
 * ```
 * @since 0.1.0
 */
export function exportStl(
  mesh: IMeshData | IDocumentMesh,
  options: IExportStlOptions = {},
): Uint8Array | string {
  const data = "parts" in mesh ? mergeDocumentMesh(mesh) : mesh;
  const name = options.name ?? "mesh";
  return options.format === EStlFormat.ASCII ? asciiStl(data, name) : binaryStl(data, name);
}
