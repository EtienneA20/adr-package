import { createSvgIcon, type SvgIcon } from "@mui/material";

// Icônes au trait dessinées pour le package (grille 24 × 24, trait de 2) : `@mui/icons-material`
// pèserait 19 Mo pour une vingtaine de pictogrammes (CLAUDE.md, « Dépendances »).

/** Composant d'icône MUI (props de `SvgIcon` : `fontSize`, `color`, `sx`…). */
type ShapeIcon = typeof SvgIcon;

/**
 * Crée une icône au trait, qui suit la couleur du texte.
 *
 * @param d - Données de tracé SVG (plusieurs sous-tracés possibles).
 * @param name - Nom affiché par les outils de développement.
 * @returns Le composant d'icône.
 */
function strokeIcon(d: string, name: string): ShapeIcon {
  return createSvgIcon(
    <path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />,
    name,
  );
}

/**
 * Icône « annuler ».
 *
 * @internal
 */
export const UndoIcon = strokeIcon("M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11", "Undo");
/**
 * Icône « rétablir ».
 *
 * @internal
 */
export const RedoIcon = strokeIcon("m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13", "Redo");
/**
 * Icône « zoom avant ».
 *
 * @internal
 */
export const ZoomInIcon = strokeIcon(
  "M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0zM21 21l-5-5M11 8v6M8 11h6",
  "ZoomIn",
);
/**
 * Icône « zoom arrière ».
 *
 * @internal
 */
export const ZoomOutIcon = strokeIcon(
  "M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0zM21 21l-5-5M8 11h6",
  "ZoomOut",
);
/**
 * Icône « ajuster la vue ».
 *
 * @internal
 */
export const FitIcon = strokeIcon("M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5", "Fit");
/**
 * Icône « aimantation ».
 *
 * @internal
 */
export const MagnetIcon = strokeIcon(
  "M6 4v8a6 6 0 0 0 12 0V4h-4v8a2 2 0 0 1-4 0V4zM6 8h4M14 8h4",
  "Magnet",
);
/**
 * Icône « édition symétrique ».
 *
 * @internal
 */
export const SymmetryIcon = strokeIcon(
  "M12 3v2M12 9v2M12 15v2M12 21v-1M9 7 4 17h5zM15 7l5 10h-5z",
  "Symmetry",
);
/**
 * Icône « supprimer ».
 *
 * @internal
 */
export const DeleteIcon = strokeIcon(
  "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  "Delete",
);
/**
 * Icône « verrouillé ».
 *
 * @internal
 */
export const LockIcon = strokeIcon("M6 11h12v9H6zM8 11V7a4 4 0 0 1 8 0v4", "Lock");
/**
 * Icône « déverrouillé ».
 *
 * @internal
 */
export const LockOpenIcon = strokeIcon("M6 11h12v9H6zM8 11V7a4 4 0 0 1 7.5-2", "LockOpen");
/**
 * Icône « visible ».
 *
 * @internal
 */
export const VisibleIcon = strokeIcon(
  "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  "Visible",
);
/**
 * Icône « masqué ».
 *
 * @internal
 */
export const HiddenIcon = strokeIcon(
  "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM4 4l16 16",
  "Hidden",
);
/**
 * Icône « monter ».
 *
 * @internal
 */
export const ArrowUpIcon = strokeIcon("M12 19V5M6 11l6-6 6 6", "ArrowUp");
/**
 * Icône « descendre ».
 *
 * @internal
 */
export const ArrowDownIcon = strokeIcon("M12 5v14M6 13l6 6 6-6", "ArrowDown");
/**
 * Icône « dupliquer ».
 *
 * @internal
 */
export const DuplicateIcon = strokeIcon("M9 9h11v11H9zM5 15H4V4h11v1", "Duplicate");
/**
 * Icône « exporter ».
 *
 * @internal
 */
export const DownloadIcon = strokeIcon("M12 4v11M7 10l5 5 5-5M5 20h14", "Download");
/**
 * Icône « outil de sélection ».
 *
 * @internal
 */
export const SelectToolIcon = strokeIcon("m5 3 14 7-6 2-3 6z", "SelectTool");
/**
 * Icône « ajouter une ancre ».
 *
 * @internal
 */
export const AddAnchorIcon = strokeIcon("M4 15h5v5H4zM16 4v8M12 8h8", "AddAnchor");
/**
 * Icône « supprimer une ancre ».
 *
 * @internal
 */
export const DeleteAnchorIcon = strokeIcon("M4 15h5v5H4zM12 8h8", "DeleteAnchor");
/**
 * Icône « convertir une ancre ».
 *
 * @internal
 */
export const ConvertAnchorIcon = strokeIcon("M3 20C6 9 18 9 21 20M10 4h4v4h-4z", "ConvertAnchor");
/**
 * Icône « outil main ».
 *
 * @internal
 */
export const PanToolIcon = strokeIcon(
  "M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3",
  "PanTool",
);
/**
 * Icône « outil cote ».
 *
 * @internal
 */
export const DimensionToolIcon = strokeIcon(
  "M4 7v10M20 7v10M4 12h16M7 9l-3 3 3 3M17 9l3 3-3 3",
  "DimensionTool",
);
/**
 * Icône « calibrer un calque ».
 *
 * @internal
 */
export const CalibrateToolIcon = strokeIcon(
  "M3 17 17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2",
  "CalibrateTool",
);
/**
 * Icône « image ».
 *
 * @internal
 */
export const ImageIcon = strokeIcon("M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15 9h.01", "Image");
/**
 * Icône « erreur ».
 *
 * @internal
 */
export const ErrorIcon = strokeIcon(
  "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 8v5M12 16v.01",
  "Error",
);
/**
 * Icône « avertissement ».
 *
 * @internal
 */
export const WarningIcon = strokeIcon("M12 3 2 20h20zM12 10v4M12 17v.01", "Warning");
/**
 * Icône « outil rectangle ».
 *
 * @internal
 */
export const RectangleToolIcon = strokeIcon("M4 6h16v12H4z", "RectangleTool");
/**
 * Icône « outil cercle ».
 *
 * @internal
 */
export const CircleToolIcon = strokeIcon("M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0z", "CircleTool");
/**
 * Icône « outil polygone ».
 *
 * @internal
 */
export const PolygonToolIcon = strokeIcon("m12 3 8 4.6v8.8L12 21l-8-4.6V7.6z", "PolygonTool");
/**
 * Icône « outil plume ».
 *
 * @internal
 */
export const PenToolIcon = strokeIcon(
  "M4 20c4-1 8-2 11-5l3-7-2-2-7 3c-3 3-4 7-5 11zM4 20l7-7",
  "PenTool",
);
/**
 * Icône « outil mesure ».
 *
 * @internal
 */
export const MeasureToolIcon = strokeIcon("M3 8h18v8H3zM7 8v3M11 8v5M15 8v3M19 8v3", "MeasureTool");
/**
 * Icône « copier ».
 *
 * @internal
 */
export const CopyIcon = strokeIcon("M9 9h11v11H9zM5 15H4V4h11v1", "Copy");
/**
 * Icône « couper ».
 *
 * @internal
 */
export const CutIcon = strokeIcon(
  "M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM7.5 15.5 17 3M16.5 15.5 7 3",
  "Cut",
);
/**
 * Icône « coller ».
 *
 * @internal
 */
export const PasteIcon = strokeIcon("M8 5H5v16h14V5h-3M8 3h8v4H8zM9 12h6M9 16h6", "Paste");
/**
 * Icône « aide ».
 *
 * @internal
 */
export const HelpIcon = strokeIcon(
  "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 17v.01",
  "Help",
);
/**
 * Icône « ajouter ».
 *
 * @internal
 */
export const AddIcon = strokeIcon("M12 5v14M5 12h14", "Add");
/**
 * Icône « aligner à gauche ».
 *
 * @internal
 */
export const AlignLeftIcon = strokeIcon("M4 3v18M8 6h12v4H8zM8 14h7v4H8z", "AlignLeft");
/**
 * Icône « centrer sur une verticale ».
 *
 * @internal
 */
export const AlignCenterXIcon = strokeIcon(
  "M12 3v3M12 10v4M12 18v3M5 6h14v4H5zM8 14h8v4H8z",
  "AlignCenterX",
);
/**
 * Icône « aligner à droite ».
 *
 * @internal
 */
export const AlignRightIcon = strokeIcon("M20 3v18M4 6h12v4H4zM9 14h7v4H9z", "AlignRight");
/**
 * Icône « aligner en haut ».
 *
 * @internal
 */
export const AlignTopIcon = strokeIcon("M3 4h18M6 8h4v12H6zM14 8h4v7h-4z", "AlignTop");
/**
 * Icône « centrer sur une horizontale ».
 *
 * @internal
 */
export const AlignCenterYIcon = strokeIcon(
  "M3 12h3M10 12h4M18 12h3M6 5h4v14H6zM14 8h4v8h-4z",
  "AlignCenterY",
);
/**
 * Icône « aligner en bas ».
 *
 * @internal
 */
export const AlignBottomIcon = strokeIcon("M3 20h18M6 4h4v12H6zM14 9h4v7h-4z", "AlignBottom");
/**
 * Icône « répartir en largeur ».
 *
 * @internal
 */
export const DistributeXIcon = strokeIcon("M3 4v16M21 4v16M9 7h6v10H9z", "DistributeX");
/**
 * Icône « répartir en hauteur ».
 *
 * @internal
 */
export const DistributeYIcon = strokeIcon("M4 3h16M4 21h16M7 9h10v6H7z", "DistributeY");
/**
 * Icône « tourner à gauche ».
 *
 * @internal
 */
export const RotateLeftIcon = strokeIcon("M4 4v5h5M4.5 9a8 8 0 1 1-.4 5", "RotateLeft");
/**
 * Icône « tourner à droite ».
 *
 * @internal
 */
export const RotateRightIcon = strokeIcon("M20 4v5h-5M19.5 9a8 8 0 1 0 .4 5", "RotateRight");
/**
 * Icône « retourner gauche et droite ».
 *
 * @internal
 */
export const MirrorXIcon = strokeIcon("M12 3v18M9 7v10H3zM15 7v10h6z", "MirrorX");
/**
 * Icône « retourner haut et bas ».
 *
 * @internal
 */
export const MirrorYIcon = strokeIcon("M3 12h18M7 9h10V3zM7 15h10v6z", "MirrorY");
/**
 * Icône « réunir ».
 *
 * @internal
 */
export const UnionIcon = strokeIcon("M4 4h11v5h5v11H9v-5H4z", "Union");
/**
 * Icône « soustraire ».
 *
 * @internal
 */
export const SubtractIcon = strokeIcon(
  "M4 4h11v5H9v6H4zM12.5 20H20v-7.5M9 20h.01M20 9h.01",
  "Subtract",
);
/**
 * Icône « garder la partie commune ».
 *
 * @internal
 */
export const IntersectIcon = strokeIcon("M9 9h6v6H9zM4 12V4h8M20 12v8h-8", "Intersect");
/**
 * Icône « plein écran ».
 *
 * @internal
 */
export const FullscreenIcon = strokeIcon("M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7", "Fullscreen");
/**
 * Icône « enregistrer une image ».
 *
 * @internal
 */
export const CameraIcon = strokeIcon(
  "M4 8h3l2-3h6l2 3h3v11H4zM15 13a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  "Camera",
);
/**
 * Icône « ouvrir, déplier ».
 *
 * @internal
 */
export const ChevronIcon = strokeIcon("m7 10 5 5 5-5", "Chevron");
/**
 * Icône « formes ».
 *
 * @internal
 */
export const ShapesIcon = strokeIcon("M4 11h9v9H4zM10.2 8.1a5 5 0 1 1 5.8 5.8", "Shapes");
/**
 * Icône « points du tracé ».
 *
 * @internal
 */
export const PointsIcon = strokeIcon("M5 16C5 10 10 6 16 6M3 16h4v4H3zM16 4h4v4h-4z", "Points");
/**
 * Icône « vues de la pièce ».
 *
 * @internal
 */
export const ViewsIcon = strokeIcon(
  "m12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  "Views",
);
/**
 * Icône « affichage ».
 *
 * @internal
 */
export const DisplayIcon = strokeIcon("M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4", "Display");
