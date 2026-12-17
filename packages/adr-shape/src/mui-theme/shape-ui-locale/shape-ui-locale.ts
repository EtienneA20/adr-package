import type { EStepStatus } from "../../configurator";
import type { EDimensionDrive } from "../../document";
import type { IPrintTemplateTexts } from "../../io-print";
import type { EMaterialFinish, ESurfaceZone } from "../../material";
import type { EAnchorKind } from "../../path";
import type { IEditorLocale } from "../../react";
import type { ELengthUnit } from "../../units";
import type { EEdgeFace, EEdgeProfileKind, ESectionInterpolation } from "../../volume";

/** Zones auxquelles un matériau s'attribue dans `MaterialPanel` (les motifs ont le leur). */
type MaterialZone = Exclude<ESurfaceZone, typeof ESurfaceZone.PATTERN>;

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
    readonly dxf: string;
    readonly png: string;
    readonly print: string;
    readonly stl: string;
    readonly glb: string;
    /** Annonce d'un export en cours (`{format}`). */
    readonly busy: string;
    /** Annonce d'un export terminé (`{name}`). */
    readonly done: string;
    /** Annonce d'un échec (`{message}`). */
    readonly error: string;
    /** Textes imprimés sur le gabarit. */
    readonly printTexts: IPrintTemplateTexts;
  };
  /** `MaterialPicker` et `MaterialPanel`. */
  readonly material: {
    readonly title: string;
    readonly empty: string;
    /** Nom accessible de la grille du catalogue. */
    readonly catalog: string;
    readonly search: string;
    readonly tags: string;
    readonly loading: string;
    readonly error: string;
    readonly retry: string;
    readonly noResult: string;
    /** Nom accessible de la pagination. */
    readonly pages: string;
    /** Bouton d'une page (`{page}`). */
    readonly page: string;
    readonly previousPage: string;
    readonly nextPage: string;
    readonly zone: string;
    readonly wholePart: string;
    readonly zones: Readonly<Record<MaterialZone, string>>;
    /** Matériau courant (`{name}`), ou absence de matériau. */
    readonly current: string;
    readonly none: string;
    readonly remove: string;
    readonly tint: string;
    readonly tintIntensity: string;
    readonly finish: string;
    readonly finishes: Readonly<Record<EMaterialFinish, string>>;
    /** Avertissement d'un matériau partagé (`{count}` pièces). */
    readonly shared: string;
    readonly duplicate: string;
    /** Nom de la copie (`{name}`). */
    readonly copyName: string;
    readonly patterns: string;
    readonly noPatterns: string;
    /** Résumé d'un motif (`{zones}`, `{ranges}`). */
    readonly patternSummary: string;
    readonly allEdges: string;
    readonly patternWidth: string;
    readonly patternStep: string;
    readonly patternStrength: string;
    readonly removePattern: string;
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
  /** `VolumePanel` et `EdgeProfileEditor`. */
  readonly volume: {
    readonly title: string;
    readonly empty: string;
    readonly kind: string;
    readonly kinds: { readonly none: string; readonly extrusion: string; readonly loft: string };
    readonly thickness: string;
    readonly offset: string;
    readonly treatments: string;
    readonly treatment: string;
    readonly addTreatment: string;
    readonly removeTreatment: string;
    readonly ranges: string;
    readonly wholeContour: string;
    readonly faces: string;
    readonly faceKinds: Readonly<Record<EEdgeFace, string>>;
    readonly profile: string;
    readonly profileKinds: Readonly<Record<EEdgeProfileKind, string>>;
    readonly width: string;
    readonly edgeThickness: string;
    readonly height: string;
    readonly radius: string;
    readonly bulge: string;
    readonly depth: string;
    readonly microBevel: string;
    readonly microBevelWidth: string;
    readonly microBevelAngle: string;
    readonly customCurve: string;
    readonly preview: string;
    readonly axisFromX: string;
    readonly axisFromY: string;
    readonly axisToX: string;
    readonly axisToY: string;
    readonly interpolation: string;
    readonly interpolations: Readonly<Record<ESectionInterpolation, string>>;
    readonly sections: string;
    readonly sectionsHelp: string;
    readonly sectionsInvalid: string;
  };
}
