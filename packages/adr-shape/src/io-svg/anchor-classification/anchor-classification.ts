import { EAnchorKind, type IAnchor } from "../../path";
import { vec2Cross, vec2Dot, vec2Length } from "../../vector";

/**
 * Tolérance relative du classement : environ 0,06° d'écart d'alignement, ou 0,1 % d'écart de
 * longueur. Un fichier SVG arrondit ses coordonnées (souvent au micromètre) : une exigence
 * exacte classerait anguleuses des jonctions lisses par construction.
 */
const KIND_TOLERANCE = 1e-3;

/**
 * Type d'une ancre lue dans un fichier, déduit de ses poignées : `SHARP` sans poignée,
 * `CORNER` si une seule existe ou si elles ne sont pas opposées, `SYMMETRIC` si elles sont
 * opposées et de même longueur, `SMOOTH` sinon.
 *
 * @param anchor - Ancre.
 * @returns L'ancre, de type déduit.
 * @internal
 */
export function classifyAnchor(anchor: IAnchor): IAnchor {
  const { handleIn, handleOut } = anchor;
  const lengthIn = vec2Length(handleIn);
  const lengthOut = vec2Length(handleOut);
  if (lengthIn === 0 && lengthOut === 0) return { ...anchor, kind: EAnchorKind.SHARP };
  const product = lengthIn * lengthOut;
  const opposite =
    product > 0 &&
    Math.abs(vec2Cross(handleIn, handleOut)) <= KIND_TOLERANCE * product &&
    vec2Dot(handleIn, handleOut) < 0;
  if (!opposite) return { ...anchor, kind: EAnchorKind.CORNER };
  const symmetric =
    Math.abs(lengthIn - lengthOut) <= KIND_TOLERANCE * Math.max(lengthIn, lengthOut);
  return { ...anchor, kind: symmetric ? EAnchorKind.SYMMETRIC : EAnchorKind.SMOOTH };
}
