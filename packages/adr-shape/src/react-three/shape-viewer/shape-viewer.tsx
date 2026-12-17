import { Canvas } from "@react-three/fiber";
import {
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import type { Material } from "three";

import type { IShapeDocument } from "../../document";
import type { IMeshGroup, IMeshOptions, IMeshWorkerClient } from "../../mesh";
import type { ITextureCache } from "../../three";
import { useDocumentMesh } from "../use-document-mesh";
import { EViewPreset } from "../view-preset";
import type { IShapeViewerCaptureOptions } from "../viewer-capture";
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
  /** Éléments react-three-fiber ajoutés à la scène. */
  readonly children?: ReactNode;
  /** Actions de la visionneuse (`setView`, `capture`). */
  readonly ref?: Ref<IShapeViewerHandle>;
}

/** Vue demandée et numéro de la demande (une même vue peut être redemandée). */
interface IViewRequest {
  /** Vue, absente après une rotation libre. */
  readonly view: EViewPreset | undefined;
  /** Numéro de la demande. */
  readonly version: number;
}

/**
 * Suit la vue demandée : vue contrôlée, vue choisie par `setView`, rotation libre.
 *
 * @param view - Vue contrôlée.
 * @param defaultView - Vue initiale.
 * @param onViewChange - Annonce d'un changement.
 * @returns La demande en cours, le choix d'une vue et la rotation libre.
 */
function useViewRequest(
  view: EViewPreset | undefined,
  defaultView: EViewPreset,
  onViewChange: ((view: EViewPreset | undefined) => void) | undefined,
): { request: IViewRequest; choose: (view: EViewPreset) => void; release: () => void } {
  const [request, setRequest] = useState<IViewRequest>({ view: view ?? defaultView, version: 0 });
  const [controlled, setControlled] = useState(view);
  // Nouvelle vue contrôlée : la demande suit (ajustement d'état pendant le rendu).
  if (view !== controlled) {
    setControlled(view);
    if (view !== undefined) setRequest({ view, version: request.version + 1 });
  }
  const choose = useCallback(
    (next: EViewPreset) => {
      setRequest((previous) => ({ view: next, version: previous.version + 1 }));
      onViewChange?.(next);
    },
    [onViewChange],
  );
  const release = useCallback(() => {
    if (request.view === undefined) return;
    setRequest((previous) => ({ view: undefined, version: previous.version }));
    onViewChange?.(undefined);
  }, [request.view, onViewChange]);
  return { request, choose, release };
}

/**
 * Visionneuse 3D d'un document : maillage (fil principal ou Web Worker, différé pendant
 * l'édition), matériaux du document (textures à l'échelle réelle, motifs), d'aperçu ou fournis, contrôles orbitaux, cadrage sur les pièces, vues
 * prédéfinies, éclairage de studio sans réseau, ombre de contact et capture en image. La scène
 * est à l'échelle du mètre, z du document vers le haut.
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
    props.defaultView ?? EViewPreset.THREE_QUARTER,
    props.onViewChange,
  );
  const documentMaterial = useViewerMaterials(
    props.document,
    props.materialFor === undefined && props.materials !== "preview",
    props.textures,
  );
  const api = useRef<IViewerApi>(null);
  useImperativeHandle(
    ref,
    () => ({
      setView: choose,
      capture: (options) =>
        api.current
          ? api.current.capture(options)
          : Promise.reject(new Error("La vue 3D n'est pas encore prête.")),
    }),
    [choose],
  );
  return (
    <div
      role="img"
      aria-label={props.label ?? "Aperçu 3D du document"}
      style={{ position: "relative", width: "100%", height: props.height ?? 400 }}
    >
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ fov: 35, near: 0.01, far: 100, position: [1, 0.8, 1] }}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
      >
        <ViewerScene
          mesh={mesh}
          materialFor={props.materialFor ?? documentMaterial}
          view={request.view}
          viewVersion={request.version}
          environment={props.environment}
          background={props.background}
          shadows={props.shadows ?? true}
          onUserRotate={release}
          apiRef={api}
        />
        {props.children}
      </Canvas>
    </div>
  );
}
