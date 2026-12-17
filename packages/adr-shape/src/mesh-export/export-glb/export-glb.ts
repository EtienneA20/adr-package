import { itemAt } from "../../assert";
import { EShapeErrorCode, ShapeError } from "../../errors";
import type { ESurfaceZone } from "../../material";
import type { IDocumentMesh, IMeshData, IMeshGroup } from "../../mesh-data";
import type { IMatrix2D } from "../../transform";

/** Couleurs par défaut des zones (sRGB), neutres et distinctes pour un aperçu. */
const DEFAULT_COLORS: Readonly<Record<ESurfaceZone, string>> = {
  top: "#d6d2ca",
  bottom: "#bcb7ae",
  side: "#a39d93",
  profile: "#e6e2da",
  cap: "#a39d93",
  pattern: "#c8c1b4",
};

/** Constantes du format glTF 2.0 (types de composants, cibles, mode triangles, GLB). */
const GL = {
  FLOAT: 5126,
  UNSIGNED_INT: 5125,
  ARRAY_BUFFER: 34962,
  ELEMENT_ARRAY_BUFFER: 34963,
  TRIANGLES: 4,
  MAGIC: 0x46546c67,
  JSON: 0x4e4f534a,
  BIN: 0x004e4942,
} as const;

/** Rotation (quaternion) qui passe du repère z vers le haut à celui de glTF, y vers le haut. */
const Z_UP_TO_Y_UP = [-Math.SQRT1_2, 0, 0, Math.SQRT1_2];

/**
 * Couleur sRGB `#rgb` ou `#rrggbb` convertie en facteur linéaire, comme l'attend glTF.
 *
 * @param hex - Couleur.
 * @returns Rouge, vert, bleu (linéaires) et opacité 1.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la couleur n'est pas hexadécimale.
 */
function linearColor(hex: string): number[] {
  const match = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(hex);
  if (!match) {
    throw new ShapeError(EShapeErrorCode.INVALID_ARGUMENT, `Couleur invalide : « ${hex} ».`, {
      name: "colors",
      value: hex,
    });
  }
  const digits = itemAt(match, 1);
  const full = digits.length === 3 ? digits.replace(/./g, "$&$&") : digits;
  const channels = [0, 2, 4].map((start) => parseInt(full.slice(start, start + 2), 16) / 255);
  return [...channels.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)), 1];
}

/** Document glTF en construction et ses données binaires. */
class GltfWriter {
  readonly accessors: object[] = [];
  readonly bufferViews: object[] = [];
  readonly materials: object[] = [];
  readonly meshes: object[] = [];
  private readonly chunks: Uint8Array[] = [];
  private byteLength = 0;
  private readonly materialIndex = new Map<ESurfaceZone, number>();

  /** Couleurs des zones. */
  private readonly colors: Readonly<Record<ESurfaceZone, string>>;

  /**
   * Crée un document vide.
   *
   * @param colors - Couleurs des zones.
   */
  constructor(colors: Readonly<Record<ESurfaceZone, string>>) {
    this.colors = colors;
  }

  /**
   * Ajoute un tableau typé (octets dans l'ordre de la plateforme : petit-boutiste partout en
   * pratique, comme l'exige GLB) et sa vue.
   *
   * @param array - Données (longueur multiple de 4 octets).
   * @param target - Cible de la vue.
   * @returns L'indice de la vue.
   */
  view(array: Float32Array | Uint32Array, target: number): number {
    const bytes = new Uint8Array(array.buffer, array.byteOffset, array.byteLength).slice();
    this.bufferViews.push({
      buffer: 0,
      byteOffset: this.byteLength,
      byteLength: bytes.length,
      target,
    });
    this.chunks.push(bytes);
    this.byteLength += bytes.length;
    return this.bufferViews.length - 1;
  }

  /**
   * Ajoute un accesseur.
   *
   * @param accessor - Accesseur.
   * @returns Son indice.
   */
  accessor(accessor: object): number {
    this.accessors.push(accessor);
    return this.accessors.length - 1;
  }

  /**
   * Matériau d'une zone, créé à sa première utilisation.
   *
   * @param kind - Zone.
   * @returns L'indice du matériau.
   */
  material(kind: ESurfaceZone): number {
    let index = this.materialIndex.get(kind);
    if (index === undefined) {
      index = this.materials.length;
      this.materialIndex.set(kind, index);
      this.materials.push({
        name: kind,
        pbrMetallicRoughness: {
          baseColorFactor: linearColor(this.colors[kind]),
          metallicFactor: 0,
          roughnessFactor: 0.6,
        },
      });
    }
    return index;
  }

  /**
   * Données binaires accumulées.
   *
   * @returns Les octets.
   */
  binary(): Uint8Array {
    const bytes = new Uint8Array(this.byteLength);
    let offset = 0;
    for (const chunk of this.chunks) {
      bytes.set(chunk, offset);
      offset += chunk.length;
    }
    return bytes;
  }
}

/**
 * Bornes d'un attribut à trois composantes (exigées par glTF pour `POSITION`).
 *
 * @param values - Valeurs.
 * @returns Minimums et maximums par composante.
 */
function bounds(values: Float32Array): { min: number[]; max: number[] } {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  values.forEach((value, index) => {
    min[index % 3] = Math.min(itemAt(min, index % 3), value);
    max[index % 3] = Math.max(itemAt(max, index % 3), value);
  });
  return { min, max };
}

/**
 * Ajoute le maillage d'une pièce : attributs partagés, une primitive par zone non vide.
 *
 * @param writer - Document en construction.
 * @param name - Nom du maillage.
 * @param mesh - Maillage.
 * @returns L'indice du maillage, ou `undefined` s'il n'a aucun triangle.
 */
function addMesh(writer: GltfWriter, name: string, mesh: IMeshData): number | undefined {
  const groups = mesh.groups.filter(({ count }) => count > 0);
  if (groups.length === 0) return undefined;
  const count = mesh.positions.length / 3;
  const attribute = (array: Float32Array, type: string, extra: object = {}): number =>
    writer.accessor({
      bufferView: writer.view(array, GL.ARRAY_BUFFER),
      componentType: GL.FLOAT,
      count,
      type,
      ...extra,
    });
  const attributes = {
    POSITION: attribute(mesh.positions, "VEC3", bounds(mesh.positions)),
    NORMAL: attribute(mesh.normals, "VEC3"),
    TEXCOORD_0: attribute(mesh.uvs, "VEC2"),
  };
  const indices = writer.view(mesh.indices, GL.ELEMENT_ARRAY_BUFFER);
  const primitive = (group: IMeshGroup): object => ({
    attributes,
    indices: writer.accessor({
      bufferView: indices,
      byteOffset: 4 * group.start,
      componentType: GL.UNSIGNED_INT,
      count: group.count,
      type: "SCALAR",
    }),
    material: writer.material(group.kind),
    mode: GL.TRIANGLES,
  });
  writer.meshes.push({ name, primitives: groups.map(primitive) });
  return writer.meshes.length - 1;
}

/**
 * Matrice 4 × 4 (par colonnes, comme glTF) d'un placement 2D, z inchangé.
 *
 * @param m - Placement.
 * @returns Les seize valeurs.
 */
function nodeMatrix(m: IMatrix2D): number[] {
  return [m.a, m.b, 0, 0, m.c, m.d, 0, 0, 0, 0, 1, 0, m.e, m.f, 0, 1];
}

/**
 * Conteneur GLB : en-tête, bloc JSON (complété d'espaces) et bloc binaire (complété de zéros),
 * chacun aligné sur 4 octets.
 *
 * @param json - Document glTF.
 * @param binary - Données binaires (bloc omis si vide).
 * @returns Les octets.
 */
function glbContainer(json: object, binary: Uint8Array): Uint8Array {
  const text = new TextEncoder().encode(JSON.stringify(json));
  const jsonLength = Math.ceil(text.length / 4) * 4;
  const binLength = Math.ceil(binary.length / 4) * 4;
  const total = 12 + 8 + jsonLength + (binLength > 0 ? 8 + binLength : 0);
  const bytes = new Uint8Array(total);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, GL.MAGIC, true);
  view.setUint32(4, 2, true);
  view.setUint32(8, total, true);
  view.setUint32(12, jsonLength, true);
  view.setUint32(16, GL.JSON, true);
  bytes.fill(0x20, 20, 20 + jsonLength);
  bytes.set(text, 20);
  if (binLength > 0) {
    view.setUint32(20 + jsonLength, binLength, true);
    view.setUint32(24 + jsonLength, GL.BIN, true);
    bytes.set(binary, 28 + jsonLength);
  }
  return bytes;
}

/**
 * Options de `exportGlb`.
 *
 * @example
 * ```ts
 * const options: IExportGlbOptions = { name: "plaque", colors: { profile: "#f0c080" } };
 * ```
 * @since 0.1.0
 */
export interface IExportGlbOptions {
  /** Nom de la scène (défaut `adr-shape`). */
  readonly name?: string;
  /** Couleur de base par zone, `#rgb` ou `#rrggbb` en sRGB (défaut : une couleur neutre par zone). */
  readonly colors?: Partial<Readonly<Record<ESurfaceZone, string>>>;
}

/**
 * Exporte un maillage de document au format GLB (glTF 2.0 binaire), pour un aperçu fidèle dans
 * un visualiseur ou un logiciel 3D : un nœud par pièce (nommé d'après `partId`, avec la matrice
 * de son placement), une primitive par zone avec son matériau PBR de base (une couleur par
 * nature de zone), normales lissées et coordonnées de texture (mm) conservées. Les données
 * restent en millimètres, z vers le haut ; le nœud racine les ramène aux conventions de glTF
 * (mètres, y vers le haut) par une échelle de 0,001 et une rotation.
 *
 * @param mesh - Maillage du document.
 * @param options - Nom de la scène (`adr-shape` par défaut) et couleurs des zones (`#rgb` ou
 * `#rrggbb`, sRGB).
 * @returns Les octets du fichier.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si une couleur n'est pas hexadécimale.
 * @example
 * ```ts
 * const bytes = exportGlb(meshDocument(document), { colors: { profile: "#f0c080" } });
 * const blob = new Blob([bytes], { type: "model/gltf-binary" });
 * ```
 * @since 0.1.0
 */
export function exportGlb(mesh: IDocumentMesh, options: IExportGlbOptions = {}): Uint8Array {
  const writer = new GltfWriter({ ...DEFAULT_COLORS, ...options.colors });
  const name = options.name ?? "adr-shape";
  const parts = mesh.parts.map(({ partId, mesh: data, matrix }) => {
    const index = addMesh(writer, partId, data);
    return {
      name: partId,
      matrix: nodeMatrix(matrix),
      ...(index === undefined ? {} : { mesh: index }),
    };
  });
  const children = parts.map((_, index) => index + 1);
  const binary = writer.binary();
  const document: Record<string, unknown> = {
    asset: { version: "2.0", generator: "@etiennea20/adr-shape" },
    scene: 0,
    scenes: [{ name, nodes: [0] }],
    nodes: [
      {
        name,
        rotation: Z_UP_TO_Y_UP,
        scale: [0.001, 0.001, 0.001],
        ...(children.length > 0 ? { children } : {}),
      },
      ...parts,
    ],
    meshes: writer.meshes,
    materials: writer.materials,
    accessors: writer.accessors,
    bufferViews: writer.bufferViews,
    buffers: binary.length > 0 ? [{ byteLength: binary.length }] : [],
  };
  // glTF interdit les tableaux de premier niveau vides.
  const json = Object.fromEntries(
    Object.entries(document).filter(([, value]) => !Array.isArray(value) || value.length > 0),
  );
  return glbContainer(json, binary);
}
