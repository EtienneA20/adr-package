import type Konva from "konva";
import { type ReactElement, useMemo } from "react";
import { Layer, Rect, Shape, Text } from "react-konva";

import type { IViewport } from "../../react";
import type { ELengthUnit } from "../../units";
import type { ICanvasTheme } from "../canvas-theme";
import { type IRulerTick, rulerTicks } from "../ruler-ticks";
import type { IElementSize } from "../use-element-size";

/**
 * Propriétés de {@link RulersLayer}.
 *
 * @internal
 */
export interface IRulersLayerProps {
  /** Vue. */
  readonly viewport: IViewport;
  /** Taille du canevas. */
  readonly size: IElementSize;
  /** Unité d'affichage. */
  readonly unit: ELengthUnit;
  /** Séparateur décimal. */
  readonly decimalSeparator: string;
  /** Thème. */
  readonly theme: ICanvasTheme;
}

/**
 * Traits des graduations des deux règles, dessinés en un passage.
 *
 * @param top - Graduations de la règle du haut.
 * @param left - Graduations de la règle de gauche.
 * @param ruler - Épaisseur des règles.
 * @returns La fonction de dessin.
 */
function drawTicks(top: readonly IRulerTick[], left: readonly IRulerTick[], ruler: number) {
  return (context: Konva.Context, shape: Konva.Shape): void => {
    context.beginPath();
    for (const { position, label } of top) {
      context.moveTo(position, ruler);
      context.lineTo(position, label === undefined ? ruler * 0.75 : ruler * 0.35);
    }
    for (const { position, label } of left) {
      context.moveTo(ruler, position);
      context.lineTo(label === undefined ? ruler * 0.75 : ruler * 0.35, position);
    }
    context.strokeShape(shape);
  };
}

/**
 * Règles graduées en haut et à gauche, dans l'unité d'affichage du document.
 *
 * @param props - Vue, taille, unité et thème.
 * @returns Le calque.
 * @internal
 */
export function RulersLayer(props: IRulersLayerProps): ReactElement {
  const { viewport, size, unit, decimalSeparator, theme } = props;
  const ruler = theme.sizes.rulerSize;
  const ticks = useMemo(() => {
    const common = { unit, decimalSeparator };
    const visible = ({ position }: IRulerTick) => position >= ruler;
    return {
      top: rulerTicks({
        ...common,
        origin: viewport.offset.x,
        scale: viewport.zoom,
        length: size.width,
      }).filter(visible),
      left: rulerTicks({
        ...common,
        origin: viewport.offset.y,
        scale: -viewport.zoom,
        length: size.height,
      }).filter(visible),
    };
  }, [viewport, size, unit, decimalSeparator, ruler]);
  const font = {
    fontSize: theme.sizes.fontSize * 0.85,
    fontFamily: theme.fontFamily,
    fill: theme.colors.rulerText,
  };
  return (
    <Layer name="rulers" listening={false}>
      <Rect width={size.width} height={ruler} fill={theme.colors.ruler} />
      <Rect width={ruler} height={size.height} fill={theme.colors.ruler} />
      <Shape
        name="ticks"
        sceneFunc={drawTicks(ticks.top, ticks.left, ruler)}
        stroke={theme.colors.rulerText}
        strokeWidth={1}
      />
      {ticks.top.map(({ position, label }) =>
        label === undefined ? null : (
          <Text key={`x${String(position)}`} x={position + 2} y={2} text={label} {...font} />
        ),
      )}
      {ticks.left.map(({ position, label }) =>
        label === undefined ? null : (
          <Text
            key={`y${String(position)}`}
            x={2}
            y={position - 2}
            rotation={-90}
            text={label}
            {...font}
          />
        ),
      )}
    </Layer>
  );
}
