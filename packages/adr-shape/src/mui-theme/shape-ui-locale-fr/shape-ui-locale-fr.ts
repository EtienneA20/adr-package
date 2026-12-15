import { EDITOR_LOCALE_FR } from "../../react";
import type { IShapeUiLocale } from "../shape-ui-locale";

/**
 * Textes français de l'interface (par défaut).
 *
 * @example
 * ```tsx
 * <ShapeEditor document={document} locale={SHAPE_UI_LOCALE_FR} />;
 * ```
 * @since 0.1.0
 */
export const SHAPE_UI_LOCALE_FR: IShapeUiLocale = {
  editor: EDITOR_LOCALE_FR,
  common: { invalidNumber: "Saisissez un nombre.", cancel: "Annuler" },
  toolbar: {
    label: "Outils de l'éditeur",
    undo: "Annuler",
    redo: "Rétablir",
    zoomIn: "Zoom avant",
    zoomOut: "Zoom arrière",
    fit: "Ajuster la vue au document",
    snapping: "Aimantation",
    symmetry: "Édition symétrique",
  },
  anchor: {
    title: "Ancre",
    empty: "Sélectionnez une ancre pour saisir sa position.",
    x: "X",
    y: "Y",
    kind: "Type",
    kinds: { corner: "Coin", smooth: "Lisse", symmetric: "Symétrique", sharp: "Vif" },
    handleIn: "Poignée entrante",
    handleOut: "Poignée sortante",
    length: "Longueur",
    angle: "Angle (°)",
    locked: "Verrouillée",
  },
  selection: {
    title: "Sélection",
    empty: "Rien n'est sélectionné.",
    count: "{count} élément(s) sélectionné(s)",
    dx: "Déplacement X",
    dy: "Déplacement Y",
    move: "Déplacer",
    duplicate: "Dupliquer",
    remove: "Supprimer",
  },
  dimensions: {
    title: "Cotes",
    empty: "Aucune cote.",
    drive: "Saisie",
    drives: { none: "Lecture seule", scale: "Mise à l'échelle", move: "Déplacement" },
    remove: "Supprimer la cote {name}",
  },
  parts: {
    title: "Pièces",
    empty: "Aucune pièce.",
    name: "Nom de la pièce",
    select: "Sélectionner {name}",
    lock: "Verrouiller {name}",
    unlock: "Déverrouiller {name}",
    up: "Monter {name}",
    down: "Descendre {name}",
    remove: "Supprimer {name}",
    confirmTitle: "Supprimer la pièce « {name} » ?",
    confirmMessage: "Ses cotes sont supprimées avec elle. Vous pourrez annuler.",
  },
  grid: {
    title: "Grille et aimantation",
    spacing: "Pas de la grille",
    subdivisions: "Subdivisions",
    unit: "Unité d'affichage",
    units: {
      mm: "Millimètres",
      cm: "Centimètres",
      m: "Mètres",
      in: "Pouces",
      pt: "Points",
      px: "Pixels",
    },
    snapping: "Aimantation",
    radius: "Rayon d'aimantation (px)",
    angleStep: "Pas d'angle (°)",
  },
  references: {
    title: "Calques de référence",
    empty: "Aucun calque.",
    add: "Ajouter une image",
    opacity: "Opacité de {name}",
    show: "Afficher {name}",
    hide: "Masquer {name}",
    lock: "Verrouiller {name}",
    unlock: "Déverrouiller {name}",
    calibrate: "Calibrer {name}",
    remove: "Supprimer {name}",
    distanceTitle: "Distance réelle",
    distance: "Distance entre les deux points",
    apply: "Appliquer",
  },
  validation: {
    title: "Problèmes",
    empty: "Aucun problème.",
    error: "Erreur",
    warning: "Avertissement",
    part: "Pièce « {name} »",
  },
  export: { button: "Exporter", svg: "SVG à l'échelle 1:1", json: "Document (JSON)" },
  configurator: {
    label: "Étapes de la configuration",
    previous: "Précédent",
    next: "Suivant",
    finish: "Terminer",
    progress: "Étape {index} sur {count}",
    statuses: {
      untouched: "À faire",
      modified: "Modifiée",
      valid: "Validée",
      error: "À corriger",
    },
    issues: "À corriger avant de continuer",
    complete: "Configuration terminée.",
    restored: "Votre configuration précédente a été reprise.",
  },
};
