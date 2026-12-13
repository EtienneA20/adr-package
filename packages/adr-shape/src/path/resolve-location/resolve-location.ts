import { assertParameter } from "../../assert";
import type { ICubicBezier } from "../../bezier";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { anchorIndex } from "../anchor-index";
import type { IPathLocation } from "../path-location";
import type { IPath } from "../path-model";
import { pathSegments } from "../path-segments";

/**
 * Position résolue sur un segment précis du tracé.
 *
 * @example
 * ```ts
 * const { segment, t } = resolveLocation(path, location);
 * bezierPoint(segment, t);
 * ```
 * @since 0.1.0
 */
export interface IResolvedLocation {
  /** Index du segment dans `pathSegments(path)`. */
  readonly index: number;
  /** Paramètre sur ce segment, dans [0, 1]. */
  readonly t: number;
  /** Le segment, en coordonnées absolues. */
  readonly segment: ICubicBezier;
}

/**
 * Résout une position en segment et paramètre.
 *
 * La dernière ancre d'un tracé ouvert (`t = 0`) devient la fin de l'avant-dernier segment.
 *
 * @param path - Tracé.
 * @param location - Position sur le tracé.
 * @returns Le segment, son index et le paramètre.
 * @throws {@link ShapeError} `ANCHOR_NOT_FOUND` si l'ancre n'existe pas ;
 * `INVALID_PARAMETER` si `t` n'est pas dans [0, 1], ou n'est pas 0 sur la dernière ancre d'un
 * tracé ouvert ; `INVALID_PATH` si le tracé n'a aucun segment.
 * @example
 * ```ts
 * resolveLocation(path, { anchorId: "a1", t: 0.25 }); // { index: 0, t: 0.25, segment }
 * ```
 * @since 0.1.0
 */
export function resolveLocation(path: IPath, location: IPathLocation): IResolvedLocation {
  assertParameter(location.t);
  const position = anchorIndex(path, location.anchorId);
  const segments = pathSegments(path);
  const segment = segments[position];
  if (segment) return { index: position, t: location.t, segment };
  const previous = segments[position - 1];
  if (!previous) {
    throw new ShapeError(EShapeErrorCode.INVALID_PATH, "Le tracé n'a aucun segment.", {
      anchorId: location.anchorId,
    });
  }
  if (location.t !== 0) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_PARAMETER,
      `La dernière ancre d'un tracé ouvert n'admet que t = 0 (reçu : ${String(location.t)}).`,
      { ...location },
    );
  }
  return { index: position - 1, t: 1, segment: previous };
}
