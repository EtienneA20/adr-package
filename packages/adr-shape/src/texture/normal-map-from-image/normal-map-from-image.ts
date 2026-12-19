import { assertPositive } from "../../assert";
import { luminanceOf } from "../luminance";
import type { IPixelBuffer } from "../pixel-buffer";
import { assertPixelBuffer } from "../pixel-check";
import { indexAt, realAt } from "../texel";

/**
 * Indices des voisins de chaque position sur un axe replié : précédent et suivant.
 *
 * @param length - Longueur de l'axe.
 * @returns Les indices précédents et suivants.
 */
function wrappedNeighbors(length: number): [Int32Array, Int32Array] {
  const previous = Int32Array.from({ length }, (_, index) => (index + length - 1) % length);
  const next = Int32Array.from({ length }, (_, index) => (index + 1) % length);
  return [previous, next];
}

/**
 * Écrit une normale (x, y, 1) normalisée, codée en RGB = normale × 0,5 + 0,5, alpha opaque
 * (l'écriture dans un `Uint8ClampedArray` arrondit et borne les composantes).
 *
 * @param data - Pixels de la carte.
 * @param offset - Index du pixel.
 * @param nx - Composante x avant normalisation.
 * @param ny - Composante y avant normalisation.
 */
function writeNormal(data: Uint8ClampedArray, offset: number, nx: number, ny: number): void {
  const scale = 127.5 / Math.sqrt(nx * nx + ny * ny + 1);
  data[offset] = nx * scale + 127.5;
  data[offset + 1] = ny * scale + 127.5;
  data[offset + 2] = scale + 127.5;
  data[offset + 3] = 255;
}

/**
 * Options de `normalMapFromImage`.
 *
 * @example
 * ```ts
 * const options: INormalMapOptions = { strength: 2, invertY: true };
 * ```
 * @since 0.1.0
 */
export interface INormalMapOptions {
  /** Intensité du relief, strictement positive (défaut 1). */
  readonly strength?: number;
  /** Convention DirectX : vert vers le bas de l'image (défaut : convention OpenGL). */
  readonly invertY?: boolean;
}

/**
 * Calcule une carte de normales en prenant la luminance pour une hauteur (clair : en relief),
 * pentes par le filtre de Sobel. Convention OpenGL (celle de three.js et du glTF) : vert vers
 * le haut de l'image ; `invertY` donne la convention DirectX. Les bords sont repliés : une
 * image raccordable donne une carte raccordable.
 *
 * @param image - Image.
 * @param options - `strength` : intensité du relief (défaut 1) ; `invertY` : convention DirectX.
 * @returns La carte de normales (RGB = normale × 0,5 + 0,5, alpha opaque).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour une image invalide ou une intensité qui
 * n'est pas strictement positive.
 * @example
 * ```ts
 * const normals = normalMapFromImage(texture, { strength: 2 });
 * ```
 * @since 0.1.0
 */
export function normalMapFromImage(
  image: IPixelBuffer,
  options: INormalMapOptions = {},
): IPixelBuffer {
  assertPixelBuffer(image);
  const { strength = 1, invertY = false } = options;
  assertPositive(strength, "strength");
  const { width, height } = image;
  const heights = luminanceOf(image);
  const [left, right] = wrappedNeighbors(width);
  const [up, down] = wrappedNeighbors(height);
  const data = new Uint8ClampedArray(image.data.length);
  const sign = invertY ? -strength : strength;
  for (let y = 0; y < height; y++) {
    const top = indexAt(up, y) * width;
    const middle = y * width;
    const bottom = indexAt(down, y) * width;
    for (let x = 0; x < width; x++) {
      // Filtre de Sobel : différences centrées lissées perpendiculairement (noyau
      // [1 2 1] ⊗ [−1 0 1]), moins sensibles au bruit qu'une simple différence.
      const l = indexAt(left, x);
      const r = indexAt(right, x);
      const topLeft = realAt(heights, top + l);
      const topRight = realAt(heights, top + r);
      const bottomLeft = realAt(heights, bottom + l);
      const bottomRight = realAt(heights, bottom + r);
      const slopeX =
        topRight +
        2 * realAt(heights, middle + r) +
        bottomRight -
        (topLeft + 2 * realAt(heights, middle + l) + bottomLeft);
      const slopeDown =
        bottomLeft +
        2 * realAt(heights, bottom + x) +
        bottomRight -
        (topLeft + 2 * realAt(heights, top + x) + topRight);
      // L'axe y de la normale monte : une pente vers le bas de l'image est une pente négative.
      writeNormal(data, (middle + x) * 4, -slopeX * strength, slopeDown * sign);
    }
  }
  return { data, width, height };
}
