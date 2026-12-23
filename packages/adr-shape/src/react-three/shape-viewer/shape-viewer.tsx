import { Canvas } from "@react-three/fiber";
import {
  type CSSProperties,
  useImperativeHandle,
  useRef,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import type { Material } from "three";

import type { IShapeDocument } from "../../document";
import type { IMeshGroup, IMeshOptions, IMeshWorkerClient } from "../../mesh";
import type { ITextureCache } from "../../three";
import type { EViewPreset, EViewProjection, IViewOrientation } from "../../view-options";
import { useDocumentMesh } from "../use-document-mesh";
import { useViewRequest } from "../use-view-request";
import type { IShapeViewerCaptureOptions } from "../viewer-capture";
import { useViewerFrame } from "../viewer-frame";
import { useViewerMaterials } from "../viewer-materials";
import { ViewerScene, type IViewerApi } from "../viewer-scene";

/**
 * Actions de {@link ShapeViewer}, par sa `ref`.
 *
 * @example
 * ```tsx
 * const viewer = useRef<IShapeViewerHandle>(null);
 * const png = await viewer.current?.capture({ width: 1200, height: 800 });
 * ```
 * @since 0.1.0
 */
export interface IShapeViewerHandle {
  /** Cadre la scène depuis une vue prédéfinie (et l'annonce par `onViewChange`). */
  setView(view: EViewPreset): void;
  /** Recadre la scène sans changer l'angle de vue (objet perdu de vue après un déplacement). */
  recenter(): void;
  /**
   * Affiche la visionneuse en plein écran, ou en sort (Échap aussi). À appeler dans un clic ;
   * sans effet si le navigateur le refuse.
   */
  toggleFullscreen(): Promise<void>;
  /** Capture la vue en image (PNG par défaut) ; rejetée si la scène n'est pas encore prête. */
  capture(options?: IShapeViewerCaptureOptions): Promise<Blob>;
}

/**
 * Propriétés de {@link ShapeViewer}.
 *
 * @example
 * ```tsx
 * const props: IShapeViewerProps = { document, height: 480, label: "Aperçu de la lame" };
 * ```
 * @since 0.1.0
 */
export interface IShapeViewerProps {
  /** Document à afficher, remaillé à chaque changement (après `debounceMs`). */
  readonly document: IShapeDocument;
  /** Réglages du maillage. */
  readonly meshOptions?: IMeshOptions;
  /** Client d'un worker de maillage ; sans lui, le maillage se fait sur le fil principal. */
  readonly worker?: IMeshWorkerClient;
  /** Délai avant de remailler un document modifié (ms, défaut 150). */
  readonly debounceMs?: number;
  /** Vue imposée (contrôlée) ; une nouvelle valeur recadre la scène. */
  readonly view?: EViewPreset;
  /** Vue initiale (non contrôlée, défaut `THREE_QUARTER`). */
  readonly defaultView?: EViewPreset;
  /** Appelée quand la vue change : vue choisie, ou `undefined` après une rotation libre. */
  readonly onViewChange?: (view: EViewPreset | undefined) => void;
  /**
   * Appelée à chaque mouvement de la caméra, avec son orientation (cube de vue, boussole). Les
   * appels se suivent à chaque image : éviter d'y changer l'état d'un gros composant.
   */
  readonly onOrientationChange?: (orientation: IViewOrientation) => void;
  /** Projection (défaut `PERSPECTIVE`) ; la changer garde l'angle de vue. */
  readonly projection?: EViewProjection;
  /** Dessine les arêtes vives des pièces (défaut `false`). */
  readonly edges?: boolean;
  /**
   * Quand la molette zoome et qu'un doigt fait tourner la vue : après un clic ou un appui dans
   * la visionneuse (`"click"`, défaut : la page défile normalement au-dessus d'elle), ou
   * toujours (`"always"`, pour une visionneuse qui occupe la page).
   */
  readonly activation?: "click" | "always";
  /** Indication affichée quand la page défile au-dessus de la visionneuse inactive. */
  readonly activationHint?: string;
  /** Appelée à l'entrée et à la sortie du plein écran. */
  readonly onFullscreenChange?: (fullscreen: boolean) => void;
  /**
   * Matériaux : ceux du document (`"document"`, défaut : apparence des pièces, motifs compris,
   * aperçu pour les zones sans matériau) ou les matériaux d'aperçu neutres (`"preview"`).
   */
  readonly materials?: "document" | "preview";
  /**
   * Cache de textures partagé (`createTextureCache`), par exemple entre plusieurs
   * visionneuses ; sans lui, la visionneuse en crée un et le libère au démontage.
   */
  readonly textures?: ITextureCache;
  /** Matériau d'une zone d'une pièce, à la place de `materials`. */
  readonly materialFor?: (group: IMeshGroup, partId: string) => Material;
  /** Environnement : HDRI par URL (sinon studio procédural, sans réseau) et intensité. */
  readonly environment?: { readonly files?: string; readonly intensity?: number };
  /** Fond (couleur CSS) ; transparent par défaut. */
  readonly background?: string;
  /** Ombre de contact sous les pièces (défaut `true`). */
  readonly shadows?: boolean;
  /** Hauteur de la visionneuse (px ou valeur CSS, défaut 400) ; la largeur suit le conteneur. */
  readonly height?: number | string;
  /** Nom accessible du canevas (rôle `img`, défaut « Aperçu 3D du document »). */
  readonly label?: string;
  /** Classe CSS du cadre. */
  readonly className?: string;
  /** Style du cadre (il l'emporte sur `height`). */
  readonly style?: CSSProperties;
  /** Éléments react-three-fiber ajoutés à la scène. */
  readonly children?: ReactNode;
  /** Actions de la visionneuse (`setView`, `capture`). */
  readonly ref?: Ref<IShapeViewerHandle>;
}

/**
 * Expose les actions de la visionneuse par sa `ref`.
 *
 * @param ref - Référence de l'appelant.
 * @param setView - Choix d'une vue.
 * @param toggleFullscreen - Bascule du plein écran.
 * @returns La référence à donner à la scène, qui fournit la capture et le recadrage.
 */
function useViewerHandle(
  ref: Ref<IShapeViewerHandle> | undefined,
  setView: (view: EViewPreset) => void,
  toggleFullscreen: () => Promise<void>,
): RefObject<IViewerApi | null> {
  const api = useRef<IViewerApi>(null);
  useImperativeHandle(
    ref,
    () => ({
      setView,
      toggleFullscreen,
      recenter: () => api.current?.recenter(),
      capture: (options) =>
        api.current
          ? api.current.capture(options)
          : Promise.reject(new Error("La vue 3D n'est pas encore prête.")),
    }),
    [setView, toggleFullscreen],
  );
  return api;
}

/**
 * Visionneuse 3D d'un document : maillage (fil principal ou Web Worker, différé pendant
 * l'édition), matériaux du document (textures à l'échelle réelle, motifs), d'aperçu ou fournis,
 * contrôles orbitaux, cadrage sur les pièces, vues prédéfinies, projection perspective ou orthographique, arêtes vives, plein écran, éclairage de
 * studio sans réseau, ombre de contact et capture en image. La scène est à l'échelle du mètre, z
 * du document vers le haut. La caméra reste hors des pièces ; la molette et le doigt n'agissent
 * qu'après un clic (voir `activation`).
 *
 * Le canevas porte le rôle `img` et son nom accessible (`label`) ; les vues se choisissent par
 * des boutons de l'application (`view` ou `ref.setView`). Charger ce sous-chemin à la demande
 * (`React.lazy`) : three.js est volumineux.
 *
 * @param props - Document, maillage, vue, apparence et accessibilité.
 * @returns La visionneuse.
 * @example
 * ```tsx
 * const viewer = useRef<IShapeViewerHandle>(null);
 * <ShapeViewer ref={viewer} document={document} worker={client} height={480} />;
 * <button onClick={() => viewer.current?.setView(EViewPreset.TOP)}>Dessus</button>;
 * ```
 * @since 0.1.0
 */
export function ShapeViewer({ ref, ...props }: IShapeViewerProps): ReactElement {
  const { mesh } = useDocumentMesh(props.document, {
    ...(props.meshOptions ? { meshOptions: props.meshOptions } : {}),
    ...(props.worker ? { worker: props.worker } : {}),
    ...(props.debounceMs === undefined ? {} : { debounceMs: props.debounceMs }),
  });
  const { request, choose, release } = useViewRequest(
    props.view,
    props.defaultView,
    props.onViewChange,
  );
  const { materialFor, textures } = useViewerMaterials(
    props.document,
    props.materialFor === undefined && props.materials !== "preview",
    props.textures,
  );
  const { container, style, active, hint, toggleFullscreen } = useViewerFrame(props);
  const api = useViewerHandle(ref, choose, toggleFullscreen);
  return (
    <div
      ref={container}
      className={props.className}
      role="img"
      aria-label={props.label ?? "Aperçu 3D du document"}
      style={style}
    >
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ fov: 35, near: 0.01, far: 100, position: [1, 0.8, 1] }}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
      >
        <ViewerScene
          mesh={mesh}
          materialFor={props.materialFor ?? materialFor}
          textures={textures}
          view={request.view}
          viewVersion={request.version}
          projection={props.projection}
          edges={props.edges === true}
          active={active}
          environment={props.environment}
          background={props.background}
          shadows={props.shadows !== false}
          onUserRotate={release}
          onOrientationChange={props.onOrientationChange}
          apiRef={api}
        />
        {props.children}
      </Canvas>
      {hint}
    </div>
  );
}
