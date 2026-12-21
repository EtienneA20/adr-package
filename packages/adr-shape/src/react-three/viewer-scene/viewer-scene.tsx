import { OrbitControls, OrthographicCamera } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useImperativeHandle, type ReactElement, type Ref } from "react";
import type { Material } from "three";

import type { IDocumentMesh, IMeshGroup } from "../../mesh";
import type { ITextureCache } from "../../three";
import { EViewProjection, type EViewPreset } from "../../view-options";
import { captureViewer, type IShapeViewerCaptureOptions } from "../viewer-capture";
import { useViewFraming } from "../viewer-framing";
import { ViewerLighting } from "../viewer-lighting";
import { useViewerObject } from "../viewer-object";

/**
 * Actions de la scène appelées par `ShapeViewer`.
 *
 * @internal
 */
export interface IViewerApi {
  /** Capture la vue. */
  capture(options?: IShapeViewerCaptureOptions): Promise<Blob>;
  /** Recadre la scène sans changer l'angle de vue. */
  recenter(): void;
}

/**
 * Propriétés de {@link ViewerScene}.
 *
 * @internal
 */
export interface IViewerSceneProps {
  /** Maillage du document, absent avant le premier calcul. */
  readonly mesh: IDocumentMesh | undefined;
  /** Matériau d'une zone ; matériaux d'aperçu sinon. */
  readonly materialFor: ((group: IMeshGroup, partId: string) => Material) | undefined;
  /** Cache de textures des matériaux du document. */
  readonly textures: ITextureCache;
  /** Vue demandée, absente après une rotation libre. */
  readonly view: EViewPreset | undefined;
  /** Numéro de la demande de vue (une même vue peut être redemandée). */
  readonly viewVersion: number;
  /** Projection (perspective à défaut). */
  readonly projection: EViewProjection | undefined;
  /** Arêtes vives dessinées. */
  readonly edges: boolean;
  /** Le canevas prend la molette et les gestes à un doigt (il a été cliqué). */
  readonly active: boolean;
  /** Environnement : HDRI par URL, intensité. */
  readonly environment: { readonly files?: string; readonly intensity?: number } | undefined;
  /** Fond (couleur CSS), transparent sinon. */
  readonly background: string | undefined;
  /** Ombre de contact sous les pièces. */
  readonly shadows: boolean;
  /** Appelée quand l'utilisateur fait tourner la vue. */
  readonly onUserRotate: () => void;
  /** Reçoit les actions de la scène. */
  readonly apiRef: Ref<IViewerApi>;
}

/**
 * Laisse un doigt faire défiler la page au-dessus d'un canevas inactif. Les contrôles orbitaux
 * réservent tous les gestes à leur connexion : le réglage est donc reposé quand ils changent.
 *
 * @param active - Le canevas prend les gestes à un doigt.
 */
function useTouchAction(active: boolean): void {
  const canvas = useThree((state) => state.gl.domElement);
  const controls = useThree((state) => state.controls);
  useEffect(() => {
    canvas.style.setProperty("touch-action", active ? "none" : "pan-x pan-y");
  }, [canvas, controls, active]);
}

/**
 * Scène de `ShapeViewer`, rendue dans le `Canvas` de react-three-fiber : objet du document,
 * projection, cadrage par vue, contrôles orbitaux, éclairage de studio et ombre de contact.
 *
 * @param props - Propriétés.
 * @returns La scène.
 * @internal
 */
export function ViewerScene(props: IViewerSceneProps): ReactElement {
  const bounds = useViewerObject(props.mesh, props.materialFor, {
    background: props.background,
    edges: props.edges,
  });
  const { limit, recenter } = useViewFraming(bounds, props.view, props.viewVersion);
  const invalidate = useThree((state) => state.invalidate);
  const { textures, active } = props;
  // Rendu à la demande : sans cela, une texture arrivée après la dernière image laisserait la
  // pièce noire jusqu'au prochain mouvement.
  useEffect(
    () =>
      textures.subscribe?.(() => {
        invalidate();
      }),
    [textures, invalidate],
  );
  const gl = useThree((state) => state.gl);
  useTouchAction(active);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  useImperativeHandle(
    props.apiRef,
    () => ({ capture: (options) => captureViewer(gl, scene, camera, options), recenter }),
    [gl, scene, camera, recenter],
  );
  return (
    <>
      {props.projection === EViewProjection.ORTHOGRAPHIC ? (
        <OrthographicCamera makeDefault />
      ) : null}
      <OrbitControls
        makeDefault
        enableZoom={active}
        onStart={props.onUserRotate}
        onChange={limit}
      />
      <ViewerLighting environment={props.environment} shadows={props.shadows} bounds={bounds} />
    </>
  );
}
