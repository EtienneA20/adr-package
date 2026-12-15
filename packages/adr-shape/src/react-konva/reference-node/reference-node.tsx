import { type ReactElement, useEffect, useState } from "react";
import { Group, Image, Rect } from "react-konva";

import type { IReferenceImage } from "../../document";
import type { ICanvasTheme } from "../canvas-theme";

/**
 * Image chargée depuis une source ; `undefined` tant qu'elle n'est pas prête (ou en erreur).
 *
 * @param source - URL de l'image.
 * @returns L'image, une fois chargée.
 */
function useLoadedImage(source: string): HTMLImageElement | undefined {
  const [image, setImage] = useState<HTMLImageElement>();
  useEffect(() => {
    const element = new window.Image();
    let active = true;
    element.onload = () => {
      if (active) setImage(element);
    };
    element.src = source;
    return () => {
      active = false;
    };
  }, [source]);
  return image;
}

/**
 * Propriétés de {@link ReferenceNode}.
 *
 * @internal
 */
export interface IReferenceNodeProps {
  /** Calque de référence. */
  readonly reference: IReferenceImage;
  /** Thème. */
  readonly theme: ICanvasTheme;
}

/**
 * Calque de référence dans le groupe en coordonnées du document : l'image (pixels, y vers le
 * bas) est placée comme le fait `referenceMatrix` (position, rotation, échelle, retournement
 * vertical), avec un cadre fin.
 *
 * @param props - Calque et thème.
 * @returns Le nœud.
 * @internal
 */
export function ReferenceNode({ reference, theme }: IReferenceNodeProps): ReactElement {
  const image = useLoadedImage(reference.source);
  const { width, height } = reference;
  return (
    <Group
      name="reference"
      x={reference.position.x}
      y={reference.position.y}
      rotation={(reference.rotation * 180) / Math.PI}
      scaleX={reference.scale}
      scaleY={-reference.scale}
      offsetY={height}
      listening={false}
    >
      {image ? (
        <Image image={image} width={width} height={height} opacity={reference.opacity} />
      ) : null}
      <Rect
        width={width}
        height={height}
        stroke={theme.colors.referenceFrame}
        strokeWidth={1}
        strokeScaleEnabled={false}
      />
    </Group>
  );
}
