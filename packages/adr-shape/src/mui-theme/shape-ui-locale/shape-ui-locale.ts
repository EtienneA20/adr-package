import type { EStepStatus } from "../../configurator";
import type { EDimensionDrive } from "../../document";
import type { EAnchorKind } from "../../path";
import type { IEditorLocale } from "../../react";
import type { ELengthUnit } from "../../units";

/**
 * Textes de l'interface MUI de l'éditeur, par composant. Les gabarits contiennent des
 * variables entre accolades (`{count}`, `{name}`, `{index}`).
 *
 * @example
 * ```tsx
 * <ShapeEditor document={document} locale={SHAPE_UI_LOCALE_EN} />;
 * ```
 * @since 0.1.0
 */
export interface IShapeUiLocale {
  /** Éditeur headless : outils, annonces de la région `aria-live`, séparateur décimal. */
  readonly editor: IEditorLocale;
  /** Textes communs. */
  readonly common: {
    /** Erreur d'un champ numérique illisible. */
    readonly invalidNumber: string;
    /** Bouton d'annulation d'une boîte de dialogue. */
    readonly cancel: string;
  };
  /** `ShapeToolbar`. */
  readonly toolbar: {
    readonly label: string;
    readonly undo: string;
    readonly redo: string;
    readonly zoomIn: string;
    readonly zoomOut: string;
    readonly fit: string;
    readonly snapping: string;
    readonly symmetry: string;
  };
  /** `AnchorInspector`. */
  readonly anchor: {
    readonly title: string;
    readonly empty: string;
    readonly x: string;
    readonly y: string;
    readonly kind: string;
    readonly kinds: Readonly<Record<EAnchorKind, string>>;
    readonly handleIn: string;
    readonly handleOut: string;
    readonly length: string;
    readonly angle: string;
    readonly locked: string;
  };
  /** `SelectionInspector`. */
  readonly selection: {
    readonly title: string;
    readonly empty: string;
    readonly count: string;
    readonly dx: string;
    readonly dy: string;
    readonly move: string;
    readonly duplicate: string;
    readonly remove: string;
  };
  /** `DimensionPanel`. */
  readonly dimensions: {
    readonly title: string;
    readonly empty: string;
    readonly drive: string;
    readonly drives: Readonly<Record<EDimensionDrive, string>>;
    readonly remove: string;
  };
  /** `PartList`. */
  readonly parts: {
    readonly title: string;
    readonly empty: string;
    readonly name: string;
    readonly select: string;
    readonly lock: string;
    readonly unlock: string;
    readonly up: string;
    readonly down: string;
    readonly remove: string;
    readonly confirmTitle: string;
    readonly confirmMessage: string;
  };
  /** `GridSettings`. */
  readonly grid: {
    readonly title: string;
    readonly spacing: string;
    readonly subdivisions: string;
    readonly unit: string;
    readonly units: Readonly<Record<ELengthUnit, string>>;
    readonly snapping: string;
    readonly radius: string;
    readonly angleStep: string;
  };
  /** `ReferenceImagePanel`. */
  readonly references: {
    readonly title: string;
    readonly empty: string;
    readonly add: string;
    readonly opacity: string;
    readonly show: string;
    readonly hide: string;
    readonly lock: string;
    readonly unlock: string;
    readonly calibrate: string;
    readonly remove: string;
    readonly distanceTitle: string;
    readonly distance: string;
    readonly apply: string;
  };
  /** `ValidationPanel`. */
  readonly validation: {
    readonly title: string;
    readonly empty: string;
    readonly error: string;
    readonly warning: string;
    readonly part: string;
  };
  /** `ExportMenu`. */
  readonly export: {
    readonly button: string;
    readonly svg: string;
    readonly json: string;
  };
  /** `ConfiguratorStepper`. */
  readonly configurator: {
    readonly label: string;
    readonly previous: string;
    readonly next: string;
    readonly finish: string;
    readonly progress: string;
    readonly statuses: Readonly<Record<EStepStatus, string>>;
    readonly issues: string;
    readonly complete: string;
    readonly restored: string;
  };
}
