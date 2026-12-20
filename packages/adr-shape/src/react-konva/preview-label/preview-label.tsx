import type { ReactElement } from "react";
import { Label, Tag, Text } from "react-konva";

import type { IVec2 } from "../../vector";
import type { ICanvasTheme } from "../canvas-theme";
import type { IElementSize } from "../use-element-size";

/** Distance entre le pointeur et l'étiquette (pixels). */
const GAP = 14;

/** Marge du texte dans l'étiquette (pixels). */
const PADDING = 4;

/** Largeur moyenne d'un caractère, en part de la taille du texte. */
const CHARACTER_WIDTH = 0.58;

/**
 * Propriétés de {@link PreviewLabel}.
 *
 * @internal
 */
export interface IPreviewLabelProps {
  /** Texte. */
  readonly text: string;
  /** Point accompagné (pixels). */
  readonly at: IVec2;
  /** Taille du canevas. */
  readonly size: IElementSize;
  /** Thème. */
  readonly theme: ICanvasTheme;
}

/**
 * Étiquette des dimensions d'un geste, à côté du pointeur et toujours dans le canevas.
 *
 * @param props - Texte, point, taille et thème.
 * @returns Le nœud.
 * @internal
 */
export function PreviewLabel({ text, at, size, theme }: IPreviewLabelProps): ReactElement {
  const fontSize = theme.sizes.fontSize + 1;
  const width = text.length * fontSize * CHARACTER_WIDTH + 2 * PADDING;
  const height = fontSize + 2 * PADDING;
  const x = Math.max(theme.sizes.rulerSize, Math.min(at.x + GAP, size.width - width - PADDING));
  const below = at.y + GAP;
  const y = below + height > size.height ? at.y - GAP - height : below;
  return (
    <Label name="preview-label" x={x} y={y}>
      <Tag fill={theme.colors.ruler} cornerRadius={3} stroke={theme.colors.gridMajor} />
      <Text
        text={text}
        padding={PADDING}
        fontSize={fontSize}
        fontFamily={theme.fontFamily}
        fill={theme.colors.part}
      />
    </Label>
  );
}
