import type Konva from "konva";
import { type ReactElement, type ReactNode, useMemo } from "react";
import { Group, Layer, Rect, Shape } from "react-konva";

import { valueOf } from "../../assert";
import { type IShapeDocument, resolvePlacements } from "../../document";
import type { IViewport } from "../../react";
import { ESelectionKind, type IHit, type Selection } from "../../selection";
import type { IPartFill, IPartRenderProps } from "../canvas-renderers";
import type { ICanvasTheme } from "../canvas-theme";
import { gridLines } from "../grid-lines";
import { usePartFills } from "../part-fills";
import { PartNode } from "../part-node";
import { ReferenceNode } from "../reference-node";
import type { IElementSize } from "../use-element-size";

/**
 * Propriétés de {@link SceneLayer}.
 *
 * @internal
 */
export interface ISceneLayerProps {
  /** Document. */
  readonly document: IShapeDocument;
  /** Sélection. */
  readonly selection: Selection;
  /** Élément survolé. */
  readonly hover: IHit | undefined;
  /** Vue. */
  readonly viewport: IViewport;
  /** Taille du canevas. */
  readonly size: IElementSize;
  /** Thème. */
  readonly theme: ICanvasTheme;
  /** Rendu des pièces. */
  readonly renderPart: (props: IPartRenderProps) => ReactNode;
  /** Afficher la grille. */
  readonly grid: boolean;
  /** Afficher les calques de référence. */
  readonly references: boolean;
  /** Remplit les pièces de leur matériau. */
  readonly materials: boolean;
}

/**
 * Lignes de la grille : deux formes (secondaires, principales) dessinées en un passage chacune.
 *
 * @param props - Document, vue, taille et thème.
 * @returns Les nœuds.
 */
function GridShapes({ document, viewport, size, theme }: ISceneLayerProps): ReactElement {
  const lines = useMemo(
    () => gridLines(document.grid, viewport, size),
    [document.grid, viewport, size],
  );
  const draw =
    (xs: readonly number[], ys: readonly number[]) =>
    (context: Konva.Context, shape: Konva.Shape) => {
      context.beginPath();
      for (const x of xs) {
        context.moveTo(x, 0);
        context.lineTo(x, size.height);
      }
      for (const y of ys) {
        context.moveTo(0, y);
        context.lineTo(size.width, y);
      }
      context.strokeShape(shape);
    };
  return (
    <>
      <Shape
        name="grid-minor"
        sceneFunc={draw(lines.minorX, lines.minorY)}
        stroke={theme.colors.grid}
        strokeWidth={1}
        listening={false}
      />
      <Shape
        name="grid-major"
        sceneFunc={draw(lines.majorX, lines.majorY)}
        stroke={theme.colors.gridMajor}
        strokeWidth={1}
        listening={false}
      />
    </>
  );
}

/**
 * Propriété `fill` d'une pièce, omise sans remplissage (`exactOptionalPropertyTypes`).
 *
 * @param fill - Remplissage.
 * @returns La propriété, ou rien.
 */
function withFill(fill: IPartFill | undefined): { readonly fill?: IPartFill } {
  return fill ? { fill } : {};
}

/**
 * Calque de la scène : fond, grille, puis, dans un groupe en coordonnées du document (seule sa
 * transformation change quand la vue défile ou zoome), les calques de référence et les pièces.
 *
 * @param props - État à dessiner.
 * @returns Le calque.
 * @internal
 */
export function SceneLayer(props: ISceneLayerProps): ReactElement {
  const { document, selection, hover, viewport, size, theme, renderPart } = props;
  const matrices = useMemo(() => resolvePlacements(document), [document]);
  const fillOf = usePartFills(document, props.materials);
  const selectedParts = new Set(
    selection.flatMap((item) => (item.kind === ESelectionKind.PART ? [item.partId] : [])),
  );
  const hoveredPart = hover?.item.kind === ESelectionKind.PART ? hover.item.partId : undefined;
  return (
    <Layer name="scene" listening={false}>
      <Rect width={size.width} height={size.height} fill={theme.colors.background} />
      {props.grid ? <GridShapes {...props} /> : null}
      <Group
        name="world"
        x={viewport.offset.x}
        y={viewport.offset.y}
        scaleX={viewport.zoom}
        scaleY={-viewport.zoom}
      >
        {props.references
          ? document.references
              .filter((reference) => reference.visible)
              .map((reference) => (
                <ReferenceNode key={reference.id} reference={reference} theme={theme} />
              ))
          : null}
        {document.parts.map((part) => (
          <PartNode
            key={part.id}
            part={part}
            matrix={valueOf(matrices, part.id)}
            selected={selectedParts.has(part.id)}
            hovered={hoveredPart === part.id}
            theme={theme}
            {...withFill(fillOf(part))}
            render={renderPart}
          />
        ))}
      </Group>
    </Layer>
  );
}
