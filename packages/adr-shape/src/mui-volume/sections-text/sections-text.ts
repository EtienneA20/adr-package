import { createPolylinePath } from "../../create";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { vec2 } from "../../vector";
import type { ILoftSection } from "../../volume";

/** Section saisie, une fois sa forme vérifiée. */
interface ISectionInput {
  readonly position: number;
  readonly points: readonly (readonly [number, number])[];
}

/**
 * Texte JSON des sections d'un loft : position et sommets des ancres (les poignées des
 * sections courbes n'y figurent pas ; tant que le texte n'est pas modifié, elles sont gardées).
 *
 * @param sections - Sections.
 * @returns Le texte.
 * @internal
 */
export function sectionsToText(sections: readonly ILoftSection[]): string {
  return JSON.stringify(
    sections.map(({ position, path }) => ({
      position,
      points: path.anchors.map(({ position: { x, y } }) => [x, y]),
    })),
  );
}

/**
 * Vrai si la valeur est un point `[x, y]` fini.
 *
 * @param value - Valeur lue.
 * @returns Le résultat.
 */
function isPoint(value: unknown): value is readonly [number, number] {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    value.every((item) => typeof item === "number" && Number.isFinite(item))
  );
}

/**
 * Vrai si la valeur est une section saisie (position et au moins trois points).
 *
 * @param value - Valeur lue.
 * @returns Le résultat.
 */
function isSectionInput(value: unknown): value is ISectionInput {
  if (typeof value !== "object" || value === null) return false;
  const { position, points } = value as Readonly<Record<string, unknown>>;
  return (
    typeof position === "number" &&
    Array.isArray(points) &&
    points.length >= 3 &&
    points.every(isPoint)
  );
}

/**
 * Lit le texte JSON des sections d'un loft (voir {@link sectionsToText}).
 *
 * @param text - Texte saisi.
 * @param message - Message de l'erreur (texte de la locale).
 * @returns Les sections, aux tracés fermés faits de droites. Leur nombre et leurs positions
 * sont vérifiés par `createLoft`.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si le texte n'est pas un tableau de sections.
 * @internal
 */
export function parseSections(text: string, message: string): ILoftSection[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    data = undefined;
  }
  if (!Array.isArray(data) || !data.every(isSectionInput)) {
    throw new ShapeError(EShapeErrorCode.INVALID_ARGUMENT, message, { argument: "sections" });
  }
  return data.map(({ position, points }) => ({
    position,
    path: createPolylinePath(points.map(([x, y]) => vec2(x, y))),
  }));
}
