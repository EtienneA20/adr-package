import { idGeneratorOf } from "../../id";
import { EAnchorKind, type IAnchor, type IArcOrigin } from "../../path";
import type { IVec2 } from "../../vector";
import type { IIdOptions } from "../id-options";

/**
 * Options de {@link createAnchor}.
 *
 * @example
 * ```ts
 * const options: ICreateAnchorOptions = { handleOut: vec2(5, 0), kind: EAnchorKind.CORNER };
 * ```
 * @since 0.1.0
 */
export interface ICreateAnchorOptions extends IIdOptions {
  /** Identifiant imposé (sinon produit par `createId`). */
  readonly id?: string;
  /** Poignée entrante, relative (défaut : nulle). */
  readonly handleIn?: IVec2;
  /** Poignée sortante, relative (défaut : nulle). */
  readonly handleOut?: IVec2;
  /** Type (défaut : `SHARP` sans poignée, `CORNER` sinon). */
  readonly kind?: EAnchorKind;
  /** Origine circulaire du segment sortant. */
  readonly arc?: IArcOrigin;
}

const ZERO: IVec2 = { x: 0, y: 0 };

/**
 * Crée une ancre.
 *
 * Le type n'est pas vérifié contre les poignées : il ne contraint que l'édition
 * (`setHandle`, `setAnchorKind`).
 *
 * @param position - Position (mm).
 * @param options - Identifiant, poignées, type, origine d'arc.
 * @returns L'ancre.
 * @example
 * ```ts
 * createAnchor(vec2(0, 0)); // ancre SHARP à poignées nulles, identifiant UUID
 * createAnchor(vec2(10, 0), { id: "tip", handleIn: vec2(-4, 2) }); // ancre CORNER
 * ```
 * @since 0.1.0
 */
export function createAnchor(position: IVec2, options: ICreateAnchorOptions = {}): IAnchor {
  const handleIn = options.handleIn ?? ZERO;
  const handleOut = options.handleOut ?? ZERO;
  const hasHandles = options.handleIn !== undefined || options.handleOut !== undefined;
  const anchor: IAnchor = {
    id: options.id ?? idGeneratorOf(options)(),
    position,
    handleIn,
    handleOut,
    kind: options.kind ?? (hasHandles ? EAnchorKind.CORNER : EAnchorKind.SHARP),
  };
  return options.arc ? { ...anchor, arc: options.arc } : anchor;
}
