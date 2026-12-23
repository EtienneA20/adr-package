import {
  Color,
  OrthographicCamera,
  PerspectiveCamera,
  Vector2,
  type Camera,
  type Scene,
  type WebGLRenderer,
} from "three";

import type { EViewPreset } from "../../view-options";

/**
 * Options d'une capture de `ShapeViewer`.
 *
 * @example
 * ```ts
 * const options: IShapeViewerCaptureOptions = { width: 1200, height: 800, background: "#fff" };
 * ```
 * @since 0.1.0
 */
export interface IShapeViewerCaptureOptions {
  /** Largeur de l'image (px, défaut : celle du canevas). */
  readonly width?: number;
  /** Hauteur de l'image (px, défaut : celle du canevas). */
  readonly height?: number;
  /** Fond (couleur CSS, défaut : celui de la scène). */
  readonly background?: string;
  /** Type MIME (défaut `image/png`). */
  readonly type?: string;
  /** Vue prédéfinie à capturer, sans changer celle de l'écran (défaut : la vue courante). */
  readonly view?: EViewPreset;
}

/** Moteur de rendu, réduit à ce que la capture utilise. */
type CaptureRenderer = Pick<
  WebGLRenderer,
  "domElement" | "getSize" | "getPixelRatio" | "setPixelRatio" | "setSize" | "render"
>;

/**
 * Lit le canevas en image.
 *
 * @param canvas - Canevas.
 * @param type - Type MIME.
 * @returns L'image.
 */
function toBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("La capture de la vue 3D a échoué."));
    }, type);
  });
}

/**
 * Change des réglages d'une caméra et renvoie la fonction qui les rétablit.
 *
 * @param camera - Caméra.
 * @param changes - Réglages.
 * @returns La fonction qui rétablit la caméra.
 */
function adjust<C extends PerspectiveCamera | OrthographicCamera>(
  camera: C,
  changes: Partial<C>,
): () => void {
  const previous = Object.fromEntries(
    Object.keys(changes).map((key) => [key, camera[key as keyof C]]),
  );
  const apply = (values: object): void => {
    Object.assign(camera, values);
    camera.updateProjectionMatrix();
  };
  apply(changes);
  return () => {
    apply(previous);
  };
}

/**
 * Adapte une caméra au format de l'image, sans déformer la scène : le rapport d'une caméra
 * perspective, les bords d'une caméra orthographique (tout ce qu'elle montrait reste visible).
 *
 * @param camera - Caméra.
 * @param width - Largeur de l'image.
 * @param height - Hauteur de l'image.
 * @returns La fonction qui rétablit la caméra.
 */
function fitCamera(camera: Camera, width: number, height: number): () => void {
  if (camera instanceof PerspectiveCamera) return adjust(camera, { aspect: width / height });
  if (!(camera instanceof OrthographicCamera)) return () => undefined;
  const { left, right, top, bottom } = camera;
  const scale = Math.max((right - left) / width, (top - bottom) / height) / 2;
  return adjust(camera, {
    left: -width * scale,
    right: width * scale,
    top: height * scale,
    bottom: -height * scale,
  });
}

/**
 * Capture la vue : rendu à la taille demandée (sans tenir compte de la densité de l'écran),
 * lecture du canevas, puis retour à l'état précédent (taille, densité, fond, format de la
 * caméra). Le canevas doit conserver son tampon (`preserveDrawingBuffer`).
 *
 * @param gl - Moteur de rendu.
 * @param scene - Scène.
 * @param camera - Caméra.
 * @param options - Taille, fond et format.
 * @returns L'image.
 * @internal
 */
export async function captureViewer(
  gl: CaptureRenderer,
  scene: Scene,
  camera: Camera,
  options: IShapeViewerCaptureOptions = {},
): Promise<Blob> {
  const size = gl.getSize(new Vector2());
  const pixelRatio = gl.getPixelRatio();
  const background = scene.background;
  const width = options.width ?? size.x;
  const height = options.height ?? size.y;
  if (options.background !== undefined) scene.background = new Color(options.background);
  gl.setPixelRatio(1);
  gl.setSize(width, height, false);
  const restoreCamera = fitCamera(camera, width, height);
  gl.render(scene, camera);
  // toBlob lit le canevas dès l'appel : l'état peut être rétabli sans attendre l'image.
  const capture = toBlob(gl.domElement, options.type ?? "image/png");
  scene.background = background;
  gl.setPixelRatio(pixelRatio);
  gl.setSize(size.x, size.y, false);
  restoreCamera();
  return capture;
}
