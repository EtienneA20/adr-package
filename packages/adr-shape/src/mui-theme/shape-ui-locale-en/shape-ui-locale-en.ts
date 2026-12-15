import { EDITOR_LOCALE_EN } from "../../react";
import type { IShapeUiLocale } from "../shape-ui-locale";

/**
 * Textes anglais de l'interface.
 *
 * @example
 * ```tsx
 * <ShapeEditor document={document} locale={SHAPE_UI_LOCALE_EN} />;
 * ```
 * @since 0.1.0
 */
export const SHAPE_UI_LOCALE_EN: IShapeUiLocale = {
  editor: EDITOR_LOCALE_EN,
  common: { invalidNumber: "Enter a number.", cancel: "Cancel" },
  toolbar: {
    label: "Editor tools",
    undo: "Undo",
    redo: "Redo",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    fit: "Fit view to document",
    snapping: "Snapping",
    symmetry: "Symmetric editing",
  },
  anchor: {
    title: "Anchor",
    empty: "Select an anchor to enter its position.",
    x: "X",
    y: "Y",
    kind: "Type",
    kinds: { corner: "Corner", smooth: "Smooth", symmetric: "Symmetric", sharp: "Sharp" },
    handleIn: "Incoming handle",
    handleOut: "Outgoing handle",
    length: "Length",
    angle: "Angle (°)",
    locked: "Locked",
  },
  selection: {
    title: "Selection",
    empty: "Nothing is selected.",
    count: "{count} item(s) selected",
    dx: "Move X",
    dy: "Move Y",
    move: "Move",
    duplicate: "Duplicate",
    remove: "Delete",
  },
  dimensions: {
    title: "Dimensions",
    empty: "No dimensions.",
    drive: "Input",
    drives: { none: "Read only", scale: "Scale", move: "Move" },
    remove: "Delete dimension {name}",
  },
  parts: {
    title: "Parts",
    empty: "No parts.",
    name: "Part name",
    select: "Select {name}",
    lock: "Lock {name}",
    unlock: "Unlock {name}",
    up: "Move {name} up",
    down: "Move {name} down",
    remove: "Delete {name}",
    confirmTitle: "Delete part “{name}”?",
    confirmMessage: "Its dimensions are deleted with it. You can undo.",
  },
  grid: {
    title: "Grid and snapping",
    spacing: "Grid spacing",
    subdivisions: "Subdivisions",
    unit: "Display unit",
    units: {
      mm: "Millimeters",
      cm: "Centimeters",
      m: "Meters",
      in: "Inches",
      pt: "Points",
      px: "Pixels",
    },
    snapping: "Snapping",
    radius: "Snap radius (px)",
    angleStep: "Angle step (°)",
  },
  references: {
    title: "Reference layers",
    empty: "No layers.",
    add: "Add an image",
    opacity: "Opacity of {name}",
    show: "Show {name}",
    hide: "Hide {name}",
    lock: "Lock {name}",
    unlock: "Unlock {name}",
    calibrate: "Calibrate {name}",
    remove: "Delete {name}",
    distanceTitle: "Real distance",
    distance: "Distance between the two points",
    apply: "Apply",
  },
  validation: {
    title: "Issues",
    empty: "No issues.",
    error: "Error",
    warning: "Warning",
    part: "Part “{name}”",
  },
  export: { button: "Export", svg: "SVG at 1:1 scale", json: "Document (JSON)" },
  configurator: {
    label: "Configuration steps",
    previous: "Back",
    next: "Next",
    finish: "Finish",
    progress: "Step {index} of {count}",
    statuses: {
      untouched: "To do",
      modified: "Modified",
      valid: "Done",
      error: "Needs fixing",
    },
    issues: "Fix before continuing",
    complete: "Configuration complete.",
    restored: "Your previous configuration was restored.",
  },
};
