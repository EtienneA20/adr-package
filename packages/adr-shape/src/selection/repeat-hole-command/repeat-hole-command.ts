import { assertArgument, assertFinite } from "../../assert";
import { EShapeCommandType, type ShapeCommand } from "../../command";
import type { IIdOptions } from "../../create";
import { findPart, type IShapeDocument } from "../../document";
import { transformPath } from "../../edit";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { idGeneratorOf } from "../../id";
import type { IPath } from "../../path";
import { type IMatrix2D, rotationMatrix, translationMatrix } from "../../transform";
import type { IVec2 } from "../../vector";

/** Nombre maximal de trous d'une série : une faute de frappe ne doit pas figer l'éditeur. */
const MAX_COUNT = 1000;

/**
 * Dispositions d'une série de trous (`repeatHoleCommand`).
 *
 * @example
 * ```ts
 * const repeat: HoleRepeat = { kind: EHoleRepeatKind.GRID, columns: 4, rows: 1, stepX: 20, stepY: 0 };
 * ```
 * @since 0.2.0
 */
export const EHoleRepeatKind = {
  /** Lignes et colonnes à pas constant. */
  GRID: "grid",
  /** Répartition régulière sur un cercle complet. */
  CIRCLE: "circle",
} as const;

/** Valeur possible de {@link EHoleRepeatKind}. */
export type EHoleRepeatKind = (typeof EHoleRepeatKind)[keyof typeof EHoleRepeatKind];

/**
 * Disposition d'une série de trous, dans le repère de la pièce. Le trou d'origine compte dans le
 * nombre.
 *
 * @example
 * ```ts
 * const flange: HoleRepeat = { kind: EHoleRepeatKind.CIRCLE, count: 6, center: vec2(0, 0) };
 * ```
 * @since 0.2.0
 */
export type HoleRepeat =
  | {
      /** Lignes et colonnes. */
      readonly kind: typeof EHoleRepeatKind.GRID;
      /** Nombre de colonnes, au moins 1. */
      readonly columns: number;
      /** Nombre de lignes, au moins 1. */
      readonly rows: number;
      /** Pas entre deux colonnes (mm, négatif vers la gauche). */
      readonly stepX: number;
      /** Pas entre deux lignes (mm, négatif vers le bas). */
      readonly stepY: number;
    }
  | {
      /** Cercle complet. */
      readonly kind: typeof EHoleRepeatKind.CIRCLE;
      /** Nombre de trous, au moins 2. */
      readonly count: number;
      /** Centre du cercle (mm). */
      readonly center: IVec2;
    };

/**
 * Vérifie un nombre de trous.
 *
 * @param count - Nombre.
 * @param name - Nom du paramètre.
 * @param min - Minimum.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si le nombre n'est pas un entier permis.
 */
function assertCount(count: number, name: string, min: number): void {
  const isValid = Number.isInteger(count) && count >= min && count <= MAX_COUNT;
  assertArgument(isValid, name, count, `un entier de ${String(min)} à ${String(MAX_COUNT)}`);
}

/**
 * Transformations qui donnent les copies, sans celle du trou d'origine.
 *
 * @param repeat - Disposition.
 * @returns Les matrices.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la disposition est invalide.
 */
function copyMatrices(repeat: HoleRepeat): IMatrix2D[] {
  if (repeat.kind === EHoleRepeatKind.CIRCLE) {
    const { count, center } = repeat;
    assertCount(count, "count", 2);
    const step = (2 * Math.PI) / count;
    return Array.from({ length: count - 1 }, (_, index) =>
      rotationMatrix((index + 1) * step, center),
    );
  }
  const { columns, rows, stepX, stepY } = repeat;
  assertCount(columns, "columns", 1);
  assertCount(rows, "rows", 1);
  assertCount(columns * rows, "columns × rows", 2);
  assertFinite(stepX, "stepX");
  assertFinite(stepY, "stepY");
  return Array.from({ length: columns * rows - 1 }, (_, index) => {
    const rank = index + 1;
    return translationMatrix((rank % columns) * stepX, Math.floor(rank / columns) * stepY);
  });
}

/**
 * Commande qui répète un trou d'une pièce en lignes et colonnes, ou autour d'un centre (bride,
 * roue). Les positions ne sont pas vérifiées ici : `validateDocument` signale un trou qui sort de
 * la pièce ou en touche un autre.
 *
 * @param document - Document.
 * @param hole - Pièce et ancre quelconque du trou à répéter.
 * @param repeat - Disposition.
 * @param options - Générateur des identifiants d'ancres des copies.
 * @returns La commande (`SET_CONTOUR`).
 * @throws {@link ShapeError} `PART_NOT_FOUND` si la pièce n'existe pas ; `ANCHOR_NOT_FOUND` si
 * l'ancre n'est pas celle d'un trou ; `INVALID_ARGUMENT` si la disposition compte moins de deux
 * trous, plus de 1000, ou un pas qui n'est pas fini.
 * @example
 * ```ts
 * const repeat = { kind: EHoleRepeatKind.GRID, columns: 4, rows: 2, stepX: 20, stepY: 15 } as const;
 * state = execute(state, repeatHoleCommand(document, { partId, anchorId }, repeat));
 * ```
 * @since 0.2.0
 */
export function repeatHoleCommand(
  document: IShapeDocument,
  { partId, anchorId }: { readonly partId: string; readonly anchorId: string },
  repeat: HoleRepeat,
  options: IIdOptions = {},
): ShapeCommand {
  const { contour } = findPart(document, partId);
  const hole = contour.holes.find(({ anchors }) => anchors.some(({ id }) => id === anchorId));
  if (!hole) {
    throw new ShapeError(
      EShapeErrorCode.ANCHOR_NOT_FOUND,
      "Choisissez une ancre d'un trou de la pièce.",
      { partId, anchorId },
    );
  }
  const createId = idGeneratorOf(options);
  const copies = copyMatrices(repeat).map((matrix): IPath => {
    const moved = transformPath(hole, matrix);
    return { ...moved, anchors: moved.anchors.map((anchor) => ({ ...anchor, id: createId() })) };
  });
  return {
    type: EShapeCommandType.SET_CONTOUR,
    partId,
    contour: { ...contour, holes: [...contour.holes, ...copies] },
  };
}
