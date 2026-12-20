import { type ReactElement, useDeferredValue } from "react";
import { Stage } from "react-konva";

import { useShapeEditor, useShapeEditorStore } from "../../react";
import type { IHit } from "../../selection";
import { AnnotationLayer } from "../annotation-layer";
import type { ICanvasRenderers } from "../canvas-renderers";
import type { ICanvasTheme } from "../canvas-theme";
import { EditLayer } from "../edit-layer";
import { RulersLayer } from "../rulers-layer";
import { SceneLayer } from "../scene-layer";
import type { IElementSize } from "../use-element-size";

/**
 * Éléments affichés par le canevas, tous vrais par défaut.
 *
 * @internal
 */
export interface ICanvasVisibility {
  /** Grille. */
  readonly grid: boolean;
  /** Règles. */
  readonly rulers: boolean;
  /** Problèmes de validation. */
  readonly issues: boolean;
  /** Cotes. */
  readonly dimensions: boolean;
  /** Calques de référence. */
  readonly references: boolean;
  /** Remplissage des pièces par leur matériau. */
  readonly materials: boolean;
}

/**
 * Propriétés de {@link CanvasStage}.
 *
 * @internal
 */
export interface ICanvasStageProps {
  /** Taille. */
  readonly size: IElementSize;
  /** Thème. */
  readonly theme: ICanvasTheme;
  /** Rendus. */
  readonly renderers: Required<ICanvasRenderers>;
  /** Éléments affichés. */
  readonly show: ICanvasVisibility;
  /** Élément survolé. */
  readonly hover: IHit | undefined;
}

/**
 * Scène Konva du canevas : calques de la scène, des annotations, de l'édition et des règles,
 * chacun abonné à ce qu'il dessine.
 *
 * @param props - Taille, thème, rendus, éléments affichés et survol.
 * @returns La scène.
 * @internal
 */
export function CanvasStage(props: ICanvasStageProps): ReactElement {
  const { size, theme, renderers, show, hover } = props;
  const store = useShapeEditorStore();
  const document = useShapeEditor((state) => state.editor.document);
  const selection = useShapeEditor((state) => state.selection);
  const viewport = useShapeEditor((state) => state.viewport);
  const guides = useShapeEditor((state) => state.guides);
  const preview = useShapeEditor((state) => state.preview);
  const rulerGuides = useShapeEditor((state) => state.rulerGuides);
  const symmetry = useShapeEditor((state) => state.symmetry);
  const validated = useDeferredValue(document);
  const { decimalSeparator } = store.locale;
  const common = { document, viewport, theme };
  return (
    <Stage width={size.width} height={size.height} listening={false}>
      <SceneLayer
        {...common}
        selection={selection}
        hover={hover}
        size={size}
        renderPart={renderers.part}
        grid={show.grid}
        references={show.references}
        materials={show.materials}
      />
      <AnnotationLayer
        {...common}
        validated={validated}
        renderers={renderers}
        decimalSeparator={decimalSeparator}
        dimensions={show.dimensions}
        issues={show.issues}
        symmetry={symmetry}
        size={size}
      />
      <EditLayer
        {...common}
        selection={selection}
        hover={hover}
        guides={guides}
        preview={preview}
        rulerGuides={rulerGuides}
        size={size}
        renderers={renderers}
      />
      {show.rulers ? (
        <RulersLayer
          viewport={viewport}
          size={size}
          unit={document.displayUnit}
          decimalSeparator={decimalSeparator}
          theme={theme}
        />
      ) : null}
    </Stage>
  );
}
