import {
  Color,
  PerspectiveCamera,
  Vector2,
  type Camera,
  type Scene,
  type WebGLRenderer,
} from "three";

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
 * Change le format d'une caméra perspective (une caméra orthographique n'en a pas).
 *
 * @param camera - Caméra.
 * @param aspect - Rapport largeur / hauteur.
 */
function setAspect(camera: Camera, aspect: number): void {
  if (!(camera instanceof PerspectiveCamera)) return;
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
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
  setAspect(camera, width / height);
  gl.render(scene, camera);
  // toBlob lit le canevas dès l'appel : l'état peut être rétabli sans attendre l'image.
  const capture = toBlob(gl.domElement, options.type ?? "image/png");
  scene.background = background;
  gl.setPixelRatio(pixelRatio);
  gl.setSize(size.x, size.y, false);
  setAspect(camera, size.x / size.y);
  return capture;
}
