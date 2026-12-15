import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import type { ReactElement } from "react";
import { Vector3, type Box3 } from "three";

/**
 * Propriétés de {@link ViewerLighting}.
 *
 * @internal
 */
export interface IViewerLightingProps {
  /** HDRI fourni par URL, et intensité de l'environnement. */
  readonly environment: { readonly files?: string; readonly intensity?: number } | undefined;
  /** Ombre de contact sous les pièces. */
  readonly shadows: boolean;
  /** Boîte englobante de la scène (mètres), absente sans maillage. */
  readonly bounds: Box3 | undefined;
}

/**
 * Ombre de contact posée juste sous la boîte englobante. Elle est calculée une seule fois
 * (`frames={1}`) : les pièces ne bougent pas quand la caméra tourne, et la recalculer à chaque
 * image (carte de profondeur et deux passes de flou) ralentit la rotation, surtout sans GPU.
 * `ViewerLighting` la recrée quand la boîte change.
 *
 * @param props - Boîte englobante de la scène (mètres).
 * @returns L'ombre.
 */
function GroundShadow(props: { readonly bounds: Box3 }): ReactElement {
  const { bounds } = props;
  const center = bounds.getCenter(new Vector3());
  const extent = bounds.getSize(new Vector3());
  return (
    <ContactShadows
      position={[center.x, bounds.min.y - extent.y * 0.002, center.z]}
      scale={Math.max(extent.x, extent.z) * 2}
      far={Math.max(extent.y, 1e-3) * 2}
      blur={2}
      opacity={0.45}
      resolution={512}
      frames={1}
    />
  );
}

/**
 * Studio procédural : trois panneaux lumineux (dessus, gauche, droite) rendus dans une carte
 * d'environnement.
 *
 * @param props - Intensité de l'environnement.
 * @returns L'environnement.
 */
function StudioEnvironment(props: { readonly intensity: number }): ReactElement {
  return (
    <Environment resolution={256} environmentIntensity={props.intensity}>
      <Lightformer
        form="rect"
        intensity={3}
        position={[0, 4, 0]}
        rotation-x={Math.PI / 2}
        scale={[6, 6, 1]}
      />
      <Lightformer
        form="rect"
        intensity={1.5}
        position={[-4, 1, 2]}
        rotation-y={Math.PI / 2}
        scale={[4, 2, 1]}
      />
      <Lightformer
        form="rect"
        intensity={1}
        position={[4, 1, -2]}
        rotation-y={-Math.PI / 2}
        scale={[4, 2, 1]}
      />
    </Environment>
  );
}

/**
 * Éclairage de la visionneuse : studio procédural (panneaux lumineux `Lightformer` rendus dans
 * une carte d'environnement, D-045 : aucun fichier téléchargé), ou HDRI fourni par URL ; ombre
 * de contact posée sous la boîte englobante.
 *
 * @param props - Propriétés.
 * @returns L'éclairage.
 * @internal
 */
export function ViewerLighting(props: IViewerLightingProps): ReactElement {
  const { environment, shadows, bounds } = props;
  const intensity = environment?.intensity ?? 1;
  return (
    <>
      {environment?.files === undefined ? (
        <StudioEnvironment intensity={intensity} />
      ) : (
        <Environment files={environment.files} environmentIntensity={intensity} />
      )}
      {shadows && bounds ? (
        <GroundShadow
          key={[...bounds.min.toArray(), ...bounds.max.toArray()].join(" ")}
          bounds={bounds}
        />
      ) : null}
    </>
  );
}
