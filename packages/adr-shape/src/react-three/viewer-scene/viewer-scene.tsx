import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useImperativeHandle, type ReactElement, type Ref } from "react";
import type { Material } from "three";

import type { IDocumentMesh, IMeshGroup } from "../../mesh";
import type { EViewPreset } from "../view-preset";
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
  /** Vue demandée, absente après une rotation libre. */
  readonly view: EViewPreset | undefined;
  /** Numéro de la demande de vue (une même vue peut être redemandée). */
  readonly viewVersion: number;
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
 * Scène de `ShapeViewer`, rendue dans le `Canvas` de react-three-fiber : objet du document,
 * cadrage par vue, contrôles orbitaux, éclairage de studio et ombre de contact.
 *
 * @param props - Propriétés.
 * @returns La scène.
 * @internal
 */
export function ViewerScene(props: IViewerSceneProps): ReactElement {
  const bounds = useViewerObject(props.mesh, props.materialFor, props.background);
  useViewFraming(bounds, props.view, props.viewVersion);
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  useImperativeHandle(
    props.apiRef,
    () => ({ capture: (options) => captureViewer(gl, scene, camera, options) }),
    [gl, scene, camera],
  );
  return (
    <>
      <OrbitControls makeDefault onStart={props.onUserRotate} />
      <ViewerLighting environment={props.environment} shadows={props.shadows} bounds={bounds} />
    </>
  );
}
