import { Environment, Lightformer } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type ReactElement } from "react";
import type { Box3 } from "three";

import { ContactShadow } from "../contact-shadow";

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

/** Intensité du panneau d'appoint : le dessous reste plus sombre que le dessus, mais lisible. */
const FILL_INTENSITY = 0.7;

/**
 * Ombre de contact posée juste sous la boîte englobante. Elle est calculée une seule fois, à la
 * première image : les pièces ne bougent pas quand la caméra tourne, et la recalculer à chaque
 * image (silhouette et passes de flou) ralentit la rotation, surtout sans GPU. `ViewerLighting`
 * la recrée quand la boîte change.
 *
 * @param props - Boîte englobante de la scène (mètres).
 * @returns Rien : le plan de l'ombre est ajouté à la scène.
 */
function GroundShadow({ bounds }: { readonly bounds: Box3 }): null {
  const scene = useThree((state) => state.scene);
  const invalidate = useThree((state) => state.invalidate);
  const pending = useRef<ContactShadow>(undefined);
  useEffect(() => {
    const shadow = new ContactShadow(bounds);
    pending.current = shadow;
    scene.add(shadow.plane);
    invalidate();
    return () => {
      pending.current = undefined;
      scene.remove(shadow.plane);
      shadow.dispose();
    };
  }, [scene, bounds, invalidate]);
  useFrame(({ gl, scene: current }) => {
    pending.current?.render(gl, current);
    pending.current = undefined;
  });
  return null;
}

/**
 * Studio procédural : trois panneaux lumineux (dessus, gauche, droite) et un panneau d'appoint
 * plus faible sous la scène, rendus dans une carte d'environnement. Sans l'appoint, le dessous
 * d'une pièce retournée ne refléterait que du noir.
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
      <Lightformer
        form="rect"
        intensity={FILL_INTENSITY}
        position={[0, -4, 0]}
        rotation-x={-Math.PI / 2}
        scale={[12, 12, 1]}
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
