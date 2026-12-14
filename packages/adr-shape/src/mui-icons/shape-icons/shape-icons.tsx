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
