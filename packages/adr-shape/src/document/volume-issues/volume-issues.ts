import { itemAt } from "../../assert";
import { flattenPath } from "../../path";
import { DEFAULT_MIN_THICKNESS, EPSILON } from "../../units";
import { EIssueSeverity, EValidationIssueCode, type IValidationIssue } from "../../validate";
import {
  EEdgeFace,
  EEdgeProfileKind,
  EVolumeKind,
  type EdgeProfile,
  type ICustomProfile,
  type IEdgeTreatment,
  type IExtrusionVolume,
  type ILoftVolume,
  type IMicroBevel,
} from "../../volume";
import type { IPart } from "../part";

/** Problème d'un profil, avant d'être rattaché à son traitement. */
interface IProfileProblem {
  /** Code du problème. */
  readonly code:
    typeof EValidationIssueCode.INVALID_VOLUME | typeof EValidationIssueCode.PROFILE_TOO_DEEP;
  /** Message, sans le nom du traitement. */
  readonly message: string;
}

/** Contexte d'un profil : épaisseur de la pièce et nombre de faces touchées. */
interface IProfileContext {
  /** Épaisseur de la plaque (mm). */
  readonly thickness: number;
  /** 2 pour les deux faces, 1 sinon. */
  readonly faces: number;
}

/**
 * Problème de volume, toujours bloquant.
 *
 * @param message - Message.
 * @returns Le problème.
 */
function invalid(message: string): IProfileProblem {
  return { code: EValidationIssueCode.INVALID_VOLUME, message };
}

/**
 * Avertissement d'un profil trop profond, que le maillage borne.
 *
 * @param message - Message.
 * @returns Le problème.
 */
function tooDeep(message: string): IProfileProblem {
  return { code: EValidationIssueCode.PROFILE_TOO_DEEP, message };
}

/**
 * Vrai pour un nombre fini strictement positif.
 *
 * @param value - Valeur.
 * @returns `true` si la valeur est utilisable comme longueur.
 */
function isPositive(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

/**
 * Problèmes d'un micro-biseau : largeur positive et inférieure à celle du profil, angle dans
 * ]0, π/2[.
 *
 * @param microBevel - Micro-biseau, ou `undefined`.
 * @param width - Largeur du profil (mm).
 * @returns Les problèmes.
 */
function microBevelProblems(microBevel: IMicroBevel | undefined, width: number): IProfileProblem[] {
  if (microBevel === undefined) return [];
  const { width: bevelWidth, angle } = microBevel;
  const valid = isPositive(bevelWidth) && bevelWidth < width && angle > 0 && angle < Math.PI / 2;
  return valid
    ? []
    : [invalid("micro-biseau invalide (largeur sous celle du profil, angle dans ]0, 90°[).")];
}

/**
 * Problèmes communs aux profils qui amincissent jusqu'à une épaisseur au bord (pente plate,
 * creux, bombé).
 *
 * @param width - Largeur du profil (mm).
 * @param edgeThickness - Épaisseur au bord (mm).
 * @param context - Épaisseur de la pièce.
 * @returns Les problèmes.
 */
function thinningProblems(
  width: number,
  edgeThickness: number,
  context: IProfileContext,
): IProfileProblem[] {
  if (!isPositive(width)) return [invalid("la largeur du profil doit être strictement positive.")];
  if (!(
    Number.isFinite(edgeThickness) &&
    edgeThickness >= 0 &&
    edgeThickness < context.thickness
  )) {
    return [
      invalid("l'épaisseur au bord doit être positive et inférieure à l'épaisseur de la pièce."),
    ];
  }
  return edgeThickness < DEFAULT_MIN_THICKNESS
    ? [tooDeep(`épaisseur au bord sous ${String(DEFAULT_MIN_THICKNESS)} mm, bornée au maillage.`)]
    : [];
}

/**
 * Avertissement d'une profondeur par face qui dépasse l'épaisseur disponible.
 *
 * @param depth - Profondeur retirée au bord, par face (mm).
 * @param context - Épaisseur et faces.
 * @returns Les problèmes.
 */
function depthProblems(depth: number, context: IProfileContext): IProfileProblem[] {
  return depth * context.faces > context.thickness - DEFAULT_MIN_THICKNESS
    ? [tooDeep("le profil retire plus que l'épaisseur disponible, borné au maillage.")]
    : [];
}

/**
 * Problèmes d'une courbe personnalisée : tracé ouvert, x croissant de 0 à 1, y dans [0, 1]
 * et nul à la fin (raccord avec la face).
 *
 * @param profile - Profil personnalisé.
 * @returns Les problèmes.
 */
function curveProblems(profile: ICustomProfile): IProfileProblem[] {
  const message =
    "la courbe doit être ouverte, croissante en x de 0 à 1, y dans [0, 1] et nul à la fin.";
  if (profile.curve.closed || profile.curve.anchors.length < 2) return [invalid(message)];
  const { points } = flattenPath(profile.curve);
  const first = itemAt(points, 0);
  const last = itemAt(points, points.length - 1);
  const monotone = points.every(
    (point, index) => index === 0 || point.x > itemAt(points, index - 1).x,
  );
  const bounded = points.every((point) => point.y >= -EPSILON && point.y <= 1 + EPSILON);
  const ends =
    Math.abs(first.x) <= EPSILON && Math.abs(last.x - 1) <= EPSILON && Math.abs(last.y) <= EPSILON;
  return monotone && bounded && ends ? [] : [invalid(message)];
}

/** Contrôles propres à chaque préréglage. */
const PROFILE_CHECKS: {
  readonly [K in EEdgeProfileKind]: (
    profile: Extract<EdgeProfile, { kind: K }>,
    context: IProfileContext,
  ) => IProfileProblem[];
} = {
  [EEdgeProfileKind.FLAT]: (profile, context) => [
    ...thinningProblems(profile.width, profile.edgeThickness, context),
    ...microBevelProblems(profile.microBevel, profile.width),
  ],
  [EEdgeProfileKind.BEVEL]: (profile, context) =>
    isPositive(profile.width) && isPositive(profile.height)
      ? depthProblems(profile.height, context)
      : [invalid("la largeur et la hauteur du chanfrein doivent être strictement positives.")],
  [EEdgeProfileKind.CONCAVE]: (profile, context) => {
    const problems = thinningProblems(profile.width, profile.edgeThickness, context);
    // Plus petit rayon dont l'arc reste au-dessus de la largeur du profil (sans surplomb) :
    // les deux extrémités de l'arc sont alors du même côté de son centre.
    const depth = (context.thickness - profile.edgeThickness) / context.faces;
    const minimum = (profile.width ** 2 + depth ** 2) / (2 * profile.width);
    const radius = Number.isFinite(profile.radius) && profile.radius >= minimum;
    return [
      ...problems,
      ...(problems.length === 0 && !radius
        ? [invalid(`le rayon du creux doit valoir au moins ${minimum.toFixed(2)} mm.`)]
        : []),
      ...microBevelProblems(profile.microBevel, profile.width),
    ];
  },
  [EEdgeProfileKind.CONVEX]: (profile, context) => [
    ...thinningProblems(profile.width, profile.edgeThickness, context),
    ...(profile.bulge >= 0 && profile.bulge <= 1
      ? []
      : [invalid("le bombé doit être compris entre 0 et 1.")]),
  ],
  [EEdgeProfileKind.ROUNDED]: (profile, context) =>
    isPositive(profile.radius)
      ? depthProblems(profile.radius, context)
      : [invalid("le rayon de l'arrondi doit être strictement positif.")],
  [EEdgeProfileKind.CUSTOM]: (profile, context) =>
    isPositive(profile.width) && isPositive(profile.depth)
      ? [...curveProblems(profile), ...depthProblems(profile.depth, context)]
      : [invalid("la largeur et la profondeur du profil doivent être strictement positives.")],
};

/**
 * Problèmes d'un profil de bord.
 *
 * @param profile - Profil.
 * @param context - Épaisseur et faces.
 * @returns Les problèmes.
 */
function profileProblems(profile: EdgeProfile, context: IProfileContext): IProfileProblem[] {
  const check = PROFILE_CHECKS[profile.kind] as (
    profile: EdgeProfile,
    context: IProfileContext,
  ) => IProfileProblem[];
  return check(profile, context);
}

/**
 * Problème rattaché à un traitement de bord.
 *
 * @param treatment - Traitement.
 * @param problem - Problème.
 * @returns Le problème de validation.
 */
function treatmentIssue(treatment: IEdgeTreatment, problem: IProfileProblem): IValidationIssue {
  return {
    code: problem.code,
    severity:
      problem.code === EValidationIssueCode.PROFILE_TOO_DEEP
        ? EIssueSeverity.WARNING
        : EIssueSeverity.ERROR,
    message: `Traitement « ${treatment.id} » : ${problem.message}`,
  };
}

/**
 * Problèmes d'un traitement de bord : plages absentes de la pièce, profil invalide.
 *
 * @param part - Pièce.
 * @param treatment - Traitement.
 * @param thickness - Épaisseur de la plaque (mm).
 * @returns Les problèmes.
 */
function treatmentIssues(
  part: IPart,
  treatment: IEdgeTreatment,
  thickness: number,
): IValidationIssue[] {
  const names = new Set(part.edgeRanges.map(({ name }) => name));
  const unknown: IValidationIssue[] = (treatment.edgeRanges ?? [])
    .filter((name) => !names.has(name))
    .map((name) => ({
      code: EValidationIssueCode.UNKNOWN_EDGE_RANGE,
      severity: EIssueSeverity.ERROR,
      message: `Traitement « ${treatment.id} » : aucune plage de bord « ${name} » dans la pièce.`,
    }));
  const faces = treatment.faces === EEdgeFace.BOTH ? 2 : 1;
  const problems = profileProblems(treatment.profile, { thickness, faces });
  return [...unknown, ...problems.map((problem) => treatmentIssue(treatment, problem))];
}

/**
 * Problème bloquant du volume lui-même.
 *
 * @param message - Message.
 * @returns Le problème.
 */
function volumeIssue(message: string): IValidationIssue {
  return { code: EValidationIssueCode.INVALID_VOLUME, severity: EIssueSeverity.ERROR, message };
}

/**
 * Problèmes d'une plaque : épaisseur, décalage, identifiants et traitements.
 *
 * @param part - Pièce.
 * @param volume - Volume de la pièce.
 * @returns Les problèmes.
 */
function extrusionIssues(part: IPart, volume: IExtrusionVolume): IValidationIssue[] {
  if (!isPositive(volume.thickness))
    return [volumeIssue("L'épaisseur doit être strictement positive.")];
  const ids = volume.edges.map(({ id }) => id);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  return [
    ...(Number.isFinite(volume.offset ?? 0) ? [] : [volumeIssue("Le décalage doit être fini.")]),
    ...[...new Set(duplicates)].map((id) => volumeIssue(`Traitement de bord « ${id} » répété.`)),
    ...volume.edges.flatMap((treatment) => treatmentIssues(part, treatment, volume.thickness)),
  ];
}

/**
 * Problèmes d'un loft : axe, nombre, positions et forme des sections, décalage.
 *
 * @param volume - Volume de la pièce.
 * @returns Les problèmes.
 */
function loftIssues(volume: ILoftVolume): IValidationIssue[] {
  const { axis, sections } = volume;
  const issues: IValidationIssue[] = [];
  if (!isPositive(Math.hypot(axis.to.x - axis.from.x, axis.to.y - axis.from.y))) {
    issues.push(volumeIssue("L'axe du loft doit avoir une longueur non nulle."));
  }
  const increasing = sections.every(
    ({ position }, index) =>
      position >= 0 &&
      position <= 1 &&
      (index === 0 || position > itemAt(sections, index - 1).position),
  );
  if (sections.length < 2 || !increasing) {
    issues.push(
      volumeIssue("Le loft demande au moins deux sections, de positions croissantes dans [0, 1]."),
    );
  }
  sections.forEach(({ path }, index) => {
    if (!path.closed || path.anchors.length < 3) {
      issues.push(
        volumeIssue(
          `La section ${String(index + 1)} doit être un tracé fermé d'au moins trois ancres.`,
        ),
      );
    }
  });
  if (!Number.isFinite(volume.offset ?? 0)) issues.push(volumeIssue("Le décalage doit être fini."));
  return issues;
}

/**
 * Valide le volume d'une pièce sans lever d'erreur : épaisseur et décalage, traitements de bord
 * (plages absentes : `UNKNOWN_EDGE_RANGE` ; profil impossible : `INVALID_VOLUME` ; profil plus
 * profond que l'épaisseur : avertissement `PROFILE_TOO_DEEP`, borné au maillage), axe et
 * sections d'un loft. L'ajustement d'un loft au contour est contrôlé au maillage
 * (`LOFT_OUTSIDE_CONTOUR`).
 *
 * @param part - Pièce.
 * @returns Les problèmes ; une liste vide pour une pièce sans volume ou au volume valide.
 * @example
 * ```ts
 * const blocking = validatePartVolume(blade).some((issue) => issue.severity === "error");
 * ```
 * @since 0.1.0
 */
export function validatePartVolume(part: IPart): readonly IValidationIssue[] {
  const { volume } = part;
  if (volume === undefined) return [];
  return volume.kind === EVolumeKind.EXTRUSION ? extrusionIssues(part, volume) : loftIssues(volume);
}
