import { type ReactElement, type ReactNode, useMemo } from "react";
import { Layer } from "react-konva";

import { type IDimensionGeometry, dimensionGeometry, dimensionText } from "../../dimension";
import {
  type Dimension,
  type IShapeDocument,
  resolvePlacements,
  validateDocument,
} from "../../document";
import { type IViewport, worldToScreen } from "../../react";
import type { ISymmetryAxis } from "../../symmetry";
import { vec2Distance } from "../../vector";
import type { ICanvasRenderers } from "../canvas-renderers";
import type { ICanvasTheme } from "../canvas-theme";
import { issuePosition } from "../issue-position";
import { dimensionToScreen } from "../screen-geometry";
import { symmetryLine } from "../symmetry-line";
import type { IElementSize } from "../use-element-size";

/**
 * Propriétés de {@link AnnotationLayer}.
 *
 * @internal
 */
export interface IAnnotationLayerProps {
  /** Document des cotes. */
  readonly document: IShapeDocument;
  /** Document validé (différé : la validation ne ralentit pas un glisser). */
  readonly validated: IShapeDocument;
  /** Vue. */
  readonly viewport: IViewport;
  /** Thème. */
  readonly theme: ICanvasTheme;
  /** Rendus. */
  readonly renderers: Required<ICanvasRenderers>;
  /** Séparateur décimal des textes. */
  readonly decimalSeparator: string;
  /** Afficher les cotes. */
  readonly dimensions: boolean;
  /** Afficher les problèmes. */
  readonly issues: boolean;
  /** Axe de symétrie actif. */
  readonly symmetry: ISymmetryAxis | undefined;
  /** Taille de la zone (pixels), pour tracer l'axe d'un bord à l'autre. */
  readonly size: IElementSize;
}

/** Longueur à l'écran (pixels) sous laquelle une cote est illisible : elle est masquée. */
const MIN_DIMENSION_LENGTH = 6;

/**
 * Géométrie d'une cote, ou `undefined` si sa cible a disparu (la validation le signale).
 *
 * @param document - Document.
 * @param dimension - Cote.
 * @returns La géométrie dans le document.
 */
function safeGeometry(
  document: IShapeDocument,
  dimension: Dimension,
): IDimensionGeometry | undefined {
  try {
    return dimensionGeometry(document, dimension);
  } catch {
    return undefined;
  }
}

/**
 * Nœuds des cotes.
 *
 * @param props - État à dessiner.
 * @returns Les nœuds.
 */
function dimensionNodes(props: IAnnotationLayerProps): ReactNode[] {
  const { document, viewport, theme, renderers, decimalSeparator } = props;
  return document.dimensions.flatMap((dimension) => {
    const geometry = safeGeometry(document, dimension);
    if (!geometry) return [];
    const onScreen = dimensionToScreen(geometry, viewport);
    if (vec2Distance(...onScreen.line) < MIN_DIMENSION_LENGTH) return [];
    const text = dimensionText(dimension, geometry.value, document.displayUnit, {
      decimalSeparator,
    });
    return [
      renderers.dimension({
        dimension,
        geometry: onScreen,
        text,
        theme,
      }),
    ];
  });
}

/**
 * Calque des annotations : cotes, puis problèmes de validation localisés.
 *
 * @param props - État à dessiner.
 * @returns Le calque.
 * @internal
 */
export function AnnotationLayer(props: IAnnotationLayerProps): ReactElement {
  const { validated, viewport, theme, renderers } = props;
  const located = useMemo(() => {
    if (!props.issues) return [];
    const matrices = resolvePlacements(validated);
    return validateDocument(validated).flatMap((issue) => {
      const position = issuePosition(validated, matrices, issue);
      return position ? [{ issue, position }] : [];
    });
  }, [validated, props.issues]);
  return (
    <Layer name="annotations" listening={false}>
      {symmetryLine(props.document, props.symmetry, viewport, { size: props.size, theme })}
      {props.dimensions ? dimensionNodes(props) : null}
      {located.map(({ issue, position }) =>
        renderers.issue({ issue, position: worldToScreen(viewport, position), theme }),
      )}
    </Layer>
  );
}
